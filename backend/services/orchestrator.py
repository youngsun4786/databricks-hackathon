import asyncio
import json
from models import Task, Message, SubTask
from services.agent_bricks import agent_service
from services import delta_store
from services.broadcast import broadcast_manager


class Orchestrator:
    def __init__(self):
        # Map of agent names to their serving endpoint names
        self.agent_registry = {
            "researcher": "workbench_researcher",
            "analyst": "workbench_analyst",
            "writer": "workbench_writer",
        }

    async def process_message(self, message: str, task_id: str | None) -> Task:
        """
        Handle incoming user message.
        If task_id is None, create a new task and start background processing.
        If task_id is provided, save the message and resume/update the task.
        """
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


orchestrator = Orchestrator()
