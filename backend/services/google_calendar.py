from __future__ import annotations

import json
import re
import secrets
from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
from pathlib import Path
from urllib.parse import urlencode
from zoneinfo import ZoneInfo

import httpx
from dateparser.search import search_dates

import config


@dataclass
class CalendarEventRequest:
    summary: str
    description: str
    start_at: datetime
    end_at: datetime
    timezone: str


class GoogleCalendarService:
    AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth"
    TOKEN_URL = "https://oauth2.googleapis.com/token"
    EVENTS_URL = "https://www.googleapis.com/calendar/v3/calendars/primary/events"
    SCOPES = ["https://www.googleapis.com/auth/calendar.events"]

    def __init__(self) -> None:
        self._pending_requests: dict[str, dict[str, str]] = {}
        self._token_path = Path(__file__).resolve().parents[1] / ".tokens" / "google_calendar_tokens.json"

    def is_configured(self) -> bool:
        return bool(
            config.GOOGLE_CLIENT_ID
            and config.GOOGLE_CLIENT_SECRET
            and config.GOOGLE_REDIRECT_URI
        )

    def is_connected(self) -> bool:
        tokens = self._load_tokens()
        return bool(tokens and (tokens.get("refresh_token") or tokens.get("access_token")))

    def looks_like_calendar_request(self, message: str) -> bool:
        lowered = message.lower()
        keywords = (
            "schedule",
            "meeting",
            "calendar",
            "appointment",
            "book",
            "call",
            "event",
        )
        return any(keyword in lowered for keyword in keywords)

    def create_auth_url(self, task_id: str, message: str, tz_name: str) -> str:
        if not self.is_configured():
            raise RuntimeError("Google Calendar is not configured")

        state = secrets.token_urlsafe(24)
        self._pending_requests[state] = {
            "task_id": task_id,
            "message": message,
            "timezone": tz_name,
        }

        params = {
            "client_id": config.GOOGLE_CLIENT_ID,
            "redirect_uri": config.GOOGLE_REDIRECT_URI,
            "response_type": "code",
            "scope": " ".join(self.SCOPES),
            "access_type": "offline",
            "prompt": "consent",
            "state": state,
        }
        return f"{self.AUTH_URL}?{urlencode(params)}"

    async def complete_oauth(self, code: str, state: str | None) -> dict[str, str] | None:
        tokens = await self._exchange_code(code)
        self._save_tokens(tokens)

        if not state:
            return None
        return self._pending_requests.pop(state, None)

    def build_connect_url(self, task_id: str, message: str, tz_name: str) -> str:
        params = urlencode({
            "task_id": task_id,
            "message": message,
            "timezone": tz_name,
        })
        return f"{config.BACKEND_URL}/api/integrations/google-calendar/connect?{params}"

    async def create_event_from_text(self, message: str, tz_name: str) -> dict:
        request = self.parse_event_request(message, tz_name)
        access_token = await self._get_access_token()
        payload = {
            "summary": request.summary,
            "description": request.description,
            "start": {
                "dateTime": request.start_at.isoformat(),
                "timeZone": request.timezone,
            },
            "end": {
                "dateTime": request.end_at.isoformat(),
                "timeZone": request.timezone,
            },
        }

        async with httpx.AsyncClient(timeout=20) as client:
            response = await client.post(
                self.EVENTS_URL,
                headers={"Authorization": f"Bearer {access_token}"},
                json=payload,
            )
            response.raise_for_status()
            data = response.json()
            data["_workbench_start_iso"] = request.start_at.isoformat()
            data["_workbench_timezone"] = request.timezone
            data["_workbench_day_link"] = self.build_day_link(request.start_at)
            return data

    def build_day_link(self, start_at: datetime) -> str:
        return (
            f"https://calendar.google.com/calendar/u/0/r/day/"
            f"{start_at.year}/{start_at.month}/{start_at.day}"
        )

    def parse_event_request(self, message: str, tz_name: str) -> CalendarEventRequest:
        try:
            tz = ZoneInfo(tz_name)
        except Exception:
            tz_name = "UTC"
            tz = ZoneInfo(tz_name)

        base = datetime.now(tz)
        matches = search_dates(
            message,
            settings={
                "TIMEZONE": tz_name,
                "TO_TIMEZONE": tz_name,
                "RETURN_AS_TIMEZONE_AWARE": True,
                "PREFER_DATES_FROM": "current_period",
                "RELATIVE_BASE": base,
            },
        )
        if not matches:
            raise ValueError("I couldn't find a date and time in that request.")

        matched_text, start_at = max(matches, key=lambda item: len(item[0]))
        if start_at.tzinfo is None:
            start_at = start_at.replace(tzinfo=tz)

        duration_minutes = self._extract_duration_minutes(message)
        end_at = start_at + timedelta(minutes=duration_minutes)
        summary = self._extract_summary(message, matched_text)

        return CalendarEventRequest(
            summary=summary,
            description=message.strip(),
            start_at=start_at,
            end_at=end_at,
            timezone=tz_name,
        )

    def _extract_duration_minutes(self, message: str) -> int:
        lowered = message.lower()

        hour_match = re.search(r"for\s+(\d+)\s*(hour|hours|hr|hrs)\b", lowered)
        if hour_match:
            return int(hour_match.group(1)) * 60

        minute_match = re.search(r"for\s+(\d+)\s*(minute|minutes|min|mins)\b", lowered)
        if minute_match:
            return int(minute_match.group(1))

        compact_hour_match = re.search(r"for\s+(\d+(?:\.\d+)?)h\b", lowered)
        if compact_hour_match:
            return int(float(compact_hour_match.group(1)) * 60)

        return 60

    def _extract_summary(self, message: str, matched_text: str) -> str:
        summary = re.sub(re.escape(matched_text), "", message, flags=re.IGNORECASE)
        summary = re.sub(
            r"\b(schedule|add|create|book|put|set up|make)\b",
            "",
            summary,
            flags=re.IGNORECASE,
        )
        summary = re.sub(
            r"\b(on|to|in|my|google)\s+calendar\b",
            "",
            summary,
            flags=re.IGNORECASE,
        )
        summary = re.sub(r"\bfor\s+\d+\s*(minutes?|mins?|hours?|hrs?|h)\b", "", summary, flags=re.IGNORECASE)
        summary = re.sub(r"\s+", " ", summary).strip(" ,.-")
        summary = re.sub(r"^(a|an|the)\s+", "", summary, flags=re.IGNORECASE)

        if not summary:
            return "Meeting"

        normalized = summary.strip()
        if normalized.lower() in {"meeting", "call", "event", "appointment"}:
            return normalized.capitalize()

        return normalized[:1].upper() + normalized[1:]

    async def _exchange_code(self, code: str) -> dict:
        async with httpx.AsyncClient(timeout=20) as client:
            response = await client.post(
                self.TOKEN_URL,
                data={
                    "code": code,
                    "client_id": config.GOOGLE_CLIENT_ID,
                    "client_secret": config.GOOGLE_CLIENT_SECRET,
                    "redirect_uri": config.GOOGLE_REDIRECT_URI,
                    "grant_type": "authorization_code",
                },
            )
            response.raise_for_status()
            data = response.json()

        existing = self._load_tokens() or {}
        refresh_token = data.get("refresh_token") or existing.get("refresh_token")
        expires_in = int(data.get("expires_in", 3600))
        data["refresh_token"] = refresh_token
        data["expires_at"] = (datetime.now(timezone.utc) + timedelta(seconds=expires_in)).isoformat()
        return data

    async def _get_access_token(self) -> str:
        tokens = self._load_tokens()
        if not tokens:
            raise RuntimeError("Google Calendar is not connected")

        expires_at_raw = tokens.get("expires_at")
        expires_at = None
        if expires_at_raw:
            expires_at = datetime.fromisoformat(expires_at_raw)
            if expires_at.tzinfo is None:
                expires_at = expires_at.replace(tzinfo=timezone.utc)

        if expires_at and expires_at > datetime.now(timezone.utc) + timedelta(seconds=60):
            return tokens["access_token"]

        refresh_token = tokens.get("refresh_token")
        if not refresh_token:
            raise RuntimeError("Google Calendar token expired and no refresh token is available")

        async with httpx.AsyncClient(timeout=20) as client:
            response = await client.post(
                self.TOKEN_URL,
                data={
                    "client_id": config.GOOGLE_CLIENT_ID,
                    "client_secret": config.GOOGLE_CLIENT_SECRET,
                    "refresh_token": refresh_token,
                    "grant_type": "refresh_token",
                },
            )
            response.raise_for_status()
            refreshed = response.json()

        refreshed["refresh_token"] = refresh_token
        refreshed["expires_at"] = (
            datetime.now(timezone.utc) + timedelta(seconds=int(refreshed.get("expires_in", 3600)))
        ).isoformat()
        self._save_tokens(refreshed)
        return refreshed["access_token"]

    def _load_tokens(self) -> dict | None:
        if not self._token_path.exists():
            return None
        return json.loads(self._token_path.read_text())

    def _save_tokens(self, tokens: dict) -> None:
        self._token_path.parent.mkdir(parents=True, exist_ok=True)
        self._token_path.write_text(json.dumps(tokens, indent=2))


google_calendar_service = GoogleCalendarService()