import asyncio
import json
from datetime import datetime
from models import Task, Message, SubTask
from services.agent_bricks import agent_service
from services import delta_store
from services.broadcast import broadcast_manager
from services.google_calendar import google_calendar_service


class Orchestrator:
    def __init__(self):
        # Map of agent names to their serving endpoint names
        self.agent_registry = {
            "researcher": "workbench_researcher",
            "analyst": "workbench_analyst",
            "writer": "workbench_writer",
        }

    async def process_message(self, message: str, task_id: str | None, tz_name: str = "UTC") -> Task:
        """
        Handle incoming user message.
        If task_id is None, create a new task and start background processing.
        If task_id is provided, save the message and resume/update the task.
        """
        if google_calendar_service.looks_like_calendar_request(message):
            return await self.handle_calendar_request(message, task_id, tz_name)

        if not task_id:
            # Create new task
            task = Task(title=message[:80], description=message, status="in_progress")
            delta_store.create_task(task)
            task_id = task.task_id

            # Broadcast task creation to all listeners
            await broadcast_manager.broadcast({
                "type": "task_created",
                "task_id": task_id,
                "title": task.title
            })

            # Save initial user message
            delta_store.add_message(Message(task_id=task_id, role="user", content=message))

            # Start orchestration in the background
            asyncio.create_task(self.process_task_background(task_id, message))
            return task
        else:
            # Existing task: save user message and potentially handle it
            delta_store.add_message(Message(task_id=task_id, role="user", content=message))
            # (Currently, the demo orchestrator only handles the initial creation)
            return delta_store.get_task(task_id)

    async def handle_calendar_request(self, message: str, task_id: str | None, tz_name: str) -> Task:
        task, is_new = await self._ensure_task_for_message(message, task_id)

        if not is_new:
            delta_store.add_message(Message(task_id=task.task_id, role="user", content=message))

        delta_store.update_task(task.task_id, status="in_progress")
        await broadcast_manager.broadcast({
            "type": "status_update",
            "task_id": task.task_id,
            "status": "in_progress",
        })

        try:
            google_calendar_service.parse_event_request(message, tz_name)
        except ValueError as exc:
            await self._broadcast_assistant_message(task.task_id, "calendar", str(exc))
            delta_store.update_task(task.task_id, status="failed")
            await broadcast_manager.broadcast({
                "type": "status_update",
                "task_id": task.task_id,
                "status": "failed",
            })
            return task

        if not google_calendar_service.is_configured():
            await self._broadcast_assistant_message(
                task.task_id,
                "calendar",
                "Google Calendar is not configured yet. Add GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, and GOOGLE_REDIRECT_URI to the backend environment.",
            )
            delta_store.update_task(task.task_id, status="failed")
            await broadcast_manager.broadcast({
                "type": "status_update",
                "task_id": task.task_id,
                "status": "failed",
            })
            return task

        if not google_calendar_service.is_connected():
            connect_url = google_calendar_service.build_connect_url(task.task_id, message, tz_name)
            await self._broadcast_assistant_message(
                task.task_id,
                "calendar",
                f"Connect Google Calendar to finish scheduling this event: {connect_url}",
            )
            return task

        await self.finish_calendar_request(task.task_id, message, tz_name)
        return delta_store.get_task(task.task_id) or task

    async def finish_calendar_request(self, task_id: str, message: str, tz_name: str) -> None:
        task = delta_store.get_task(task_id)
        if not task:
            task = Task(title=message[:80], description=message, status="in_progress")
            delta_store.create_task(task)
            task_id = task.task_id

        try:
            event = await google_calendar_service.create_event_from_text(message, tz_name)
            start_info = event.get("_workbench_start_iso") or (event.get("start") or {}).get("dateTime", "")
            day_link = event.get("_workbench_day_link", "")
            summary = event.get("summary", "Meeting")

            pretty_start = start_info
            if start_info:
                try:
                    parsed_start = datetime.fromisoformat(start_info)
                    pretty_start = parsed_start.strftime("%b %d, %Y at %I:%M %p")
                except ValueError:
                    pretty_start = start_info

            result = f"Created calendar event '{summary}' for {pretty_start}."
            if day_link:
                result += f" View it in Google Calendar: {day_link}"

            delta_store.update_task(task_id, status="completed", result=result)
            await self._broadcast_assistant_message(task_id, "calendar", result)
            await broadcast_manager.broadcast({
                "type": "status_update",
                "task_id": task_id,
                "status": "completed",
            })
            await broadcast_manager.broadcast({
                "type": "task_complete",
                "task_id": task_id,
                "result": result,
            })
        except Exception as exc:
            error_msg = f"I couldn't create the calendar event: {exc}"
            delta_store.update_task(task_id, status="failed", result=error_msg)
            await self._broadcast_assistant_message(task_id, "calendar", error_msg)
            await broadcast_manager.broadcast({
                "type": "status_update",
                "task_id": task_id,
                "status": "failed",
            })

    async def process_task_background(self, task_id: str, message: str) -> None:
        """Background orchestration logic."""
        # Update status and notify
        delta_store.update_task(task_id, status="in_progress")
        await broadcast_manager.broadcast({
            "type": "status_update",
            "task_id": task_id,
            "status": "in_progress"
        })

        await broadcast_manager.broadcast({
            "type": "agent_message",
            "task_id": task_id,
            "agent_name": "orchestrator",
            "content": "Analyzing task and assigning to agent team...",
        })

        subtasks = self._decompose(task_id, message)

        # Fan out in parallel
        async def run_agent(subtask: SubTask):
            await broadcast_manager.broadcast({
                "type": "agent_message",
                "task_id": task_id,
                "agent_name": subtask.agent_name,
                "content": f"Starting: {subtask.description}",
            })

            endpoint = self.agent_registry.get(subtask.agent_name)
            if endpoint:
                try:
                    # In a real scenario, this would be a blocking call to Databricks
                    # We run it in a thread if it's truly blocking or just await it if async
                    # SDK is currently synchronous, so loop.run_in_executor could be used
                    # but for now we'll keep it simple as the SDK is fast for small queries
                    result = agent_service.query_endpoint(
                        endpoint, [{"role": "user", "content": subtask.description}]
                    )
                except Exception:
                    # Simulation fallback
                    await asyncio.sleep(2)
                    result = f"[Simulated] Completed analysis for: {subtask.description}"
            else:
                # Simulate for demo
                await asyncio.sleep(2)
                result = f"[Simulated] Completed: {subtask.description}"

            subtask.result = result
            subtask.status = "completed"

            # Update database
            # (In a real app we might store subtasks, but here they are transient)

            await broadcast_manager.broadcast({
                "type": "agent_message",
                "task_id": task_id,
                "agent_name": subtask.agent_name,
                "content": result,
            })
            return subtask

        # Execute all subtasks in parallel
        completed = await asyncio.gather(*[run_agent(st) for st in subtasks])

        # Synthesize results
        combined = "\n\n".join(f"**{st.agent_name}**: {st.result}" for st in completed)

        # Checkpoint
        delta_store.update_task(task_id, status="awaiting_approval")
        checkpoint_msg = Message(
            task_id=task_id,
            role="checkpoint",
            content="All agents have completed their work. Please review and approve.",
            metadata={"combined_result": combined},
        )
        delta_store.add_message(checkpoint_msg)

        await broadcast_manager.broadcast({
            "type": "checkpoint",
            "task_id": task_id,
            "checkpoint_id": checkpoint_msg.message_id,
            "summary": combined,
        })

    def _decompose(self, task_id: str, message: str) -> list[SubTask]:
        """Break a task into sub-tasks for parallel execution."""
        return [
            SubTask(
                task_id=task_id,
                agent_name="researcher",
                description=f"Research background and context for: {message}",
            ),
            SubTask(
                task_id=task_id,
                agent_name="analyst",
                description=f"Analyze requirements and identify key considerations for: {message}",
            ),
            SubTask(
                task_id=task_id,
                agent_name="writer",
                description=f"Draft a comprehensive response for: {message}",
            ),
        ]

    async def handle_approval(self, task_id: str, approved: bool, feedback: str | None = None) -> None:
        if approved:
            delta_store.update_task(task_id, status="completed")
            delta_store.add_message(
                Message(task_id=task_id, role="system", content="Task approved and completed.")
            )
            await broadcast_manager.broadcast({
                "type": "status_update",
                "task_id": task_id,
                "status": "completed"
            })
        else:
            delta_store.update_task(task_id, status="in_progress")
            delta_store.add_message(
                Message(
                    task_id=task_id,
                    role="system",
                    content=f"Task rejected. Feedback: {feedback or 'None provided'}",
                )
            )
            await broadcast_manager.broadcast({
                "type": "status_update",
                "task_id": task_id,
                "status": "in_progress"
            })

    async def _ensure_task_for_message(self, message: str, task_id: str | None) -> tuple[Task, bool]:
        if task_id:
            task = delta_store.get_task(task_id)
            if task:
                return task, False

        task = Task(title=message[:80], description=message, status="in_progress")
        delta_store.create_task(task)

        await broadcast_manager.broadcast({
            "type": "task_created",
            "task_id": task.task_id,
            "title": task.title,
        })

        delta_store.add_message(Message(task_id=task.task_id, role="user", content=message))
        return task, True

    async def _broadcast_assistant_message(self, task_id: str, agent_name: str, content: str) -> None:
        delta_store.add_message(
            Message(
                task_id=task_id,
                role="assistant",
                content=content,
                agent_name=agent_name,
            )
        )
        await broadcast_manager.broadcast({
            "type": "agent_message",
            "task_id": task_id,
            "agent_name": agent_name,
            "content": content,
        })


orchestrator = Orchestrator()
