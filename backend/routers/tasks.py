from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from services import delta_store
from services.orchestrator import orchestrator

router = APIRouter()


class TaskCreate(BaseModel):
    title: str
    description: str


class RejectBody(BaseModel):
    feedback: str | None = None


@router.get("/tasks")
async def list_tasks():
    return delta_store.get_tasks()


@router.post("/tasks")
async def create_task(body: TaskCreate):
    # This creates a task and triggers the orchestrator
    # We use process_message which handles the task creation logic
    task = await orchestrator.process_message(body.description, task_id=None)
    # We override the title if provided in the REST call
    if body.title:
        delta_store.update_task(task.task_id, title=body.title)
        task.title = body.title
    return task


@router.get("/tasks/{task_id}")
async def get_task(task_id: str):
    task = delta_store.get_task(task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    messages = delta_store.get_messages(task_id)
    return {"task": task, "messages": messages}


@router.post("/tasks/{task_id}/approve")
async def approve_checkpoint(task_id: str):
    task = delta_store.get_task(task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    await orchestrator.handle_approval(task_id, approved=True)
    return {"task_id": task_id, "approved": True}


@router.post("/tasks/{task_id}/reject")
async def reject_checkpoint(task_id: str, body: RejectBody | None = None):
    task = delta_store.get_task(task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    feedback = body.feedback if body else None
    await orchestrator.handle_approval(task_id, approved=False, feedback=feedback)
    return {"task_id": task_id, "approved": False}
