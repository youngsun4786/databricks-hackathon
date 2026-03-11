from __future__ import annotations

from fastapi import APIRouter, HTTPException, Query
from fastapi.responses import RedirectResponse

import config
from services.google_calendar import google_calendar_service
from services.orchestrator import orchestrator

router = APIRouter(prefix="/api/integrations", tags=["integrations"])


@router.get("/google-calendar/status")
async def google_calendar_status():
    return {
        "configured": google_calendar_service.is_configured(),
        "connected": google_calendar_service.is_connected(),
    }


@router.get("/google-calendar/connect")
async def connect_google_calendar(
    task_id: str = Query(...),
    message: str = Query(...),
    timezone: str = Query("UTC"),
):
    if not google_calendar_service.is_configured():
        raise HTTPException(
            status_code=500,
            detail="Google Calendar is not configured. Set GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, and GOOGLE_REDIRECT_URI.",
        )

    auth_url = google_calendar_service.create_auth_url(task_id, message, timezone)
    return RedirectResponse(auth_url)


@router.get("/google-calendar/callback")
async def google_calendar_callback(code: str = Query(...), state: str | None = Query(None)):
    try:
        pending = await google_calendar_service.complete_oauth(code, state)
    except Exception as exc:
        return RedirectResponse(f"{config.FRONTEND_URL}/chat?calendar=error&reason={str(exc)}")

    task_id = None
    if pending:
        task_id = pending.get("task_id")
        await orchestrator.finish_calendar_request(
            task_id=task_id,
            message=pending["message"],
            tz_name=pending.get("timezone") or "UTC",
        )

    destination = f"{config.FRONTEND_URL}/chat?calendar=connected"
    if task_id:
        destination += f"&task_id={task_id}"
    return RedirectResponse(destination)