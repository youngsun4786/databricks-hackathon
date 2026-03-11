from fastapi import APIRouter, WebSocket, WebSocketDisconnect
import json

from services.orchestrator import orchestrator
from services.broadcast import broadcast_manager

router = APIRouter()


@router.websocket("/ws/chat")
async def chat_websocket(websocket: WebSocket):
    await broadcast_manager.connect(websocket)
    try:
        while True:
            data = await websocket.receive_text()
            try:
                msg = json.loads(data)
            except json.JSONDecodeError:
                await websocket.send_json({"type": "error", "content": "Invalid JSON"})
                continue

            msg_type = msg.get("type", "user_message")
            if msg_type != "user_message":
                await websocket.send_json({"type": "error", "content": f"Unknown message type: {msg_type}"})
                continue

            message = msg.get("message", "")
            task_id = msg.get("task_id")
            timezone = msg.get("timezone") or "UTC"

            if not message:
                await websocket.send_json({"type": "error", "content": "Empty message"})
                continue

            try:
                # process_message now handles backgrounding internally via asyncio.create_task
                await orchestrator.process_message(message, task_id, timezone)
            except Exception as e:
                await websocket.send_json({
                    "type": "error",
                    "content": f"Orchestrator error: {str(e)}",
                })
    except WebSocketDisconnect:
        broadcast_manager.disconnect(websocket)
