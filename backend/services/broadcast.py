from __future__ import annotations
from typing import Any
from fastapi import WebSocket


class BroadcastManager:
    def __init__(self):
        self._active_connections: list[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self._active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        if websocket in self._active_connections:
            self._active_connections.remove(websocket)

    async def broadcast(self, message: Any):
        """Send a message to all active WebSocket connections."""
        for connection in self._active_connections:
            try:
                await connection.send_json(message)
            except Exception:
                # Connection might be stale
                pass


broadcast_manager = BroadcastManager()
