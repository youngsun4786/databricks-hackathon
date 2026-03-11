# Workbench: AI Agent Team Platform

Workbench is a multi-agent productivity platform built for Databricks Hackathon 2026. It allows teams to submit tasks via a chat interface, which are then autonomously decomposed and executed by a team of specialized AI agents powered by **Databricks Agent Bricks**.

## Project Overview

- **Frontend:** React (TypeScript, Vite, Tailwind CSS, Lucide-react, Zustand).
- **Backend:** Python (FastAPI, Pydantic, Uvicorn, Websockets).
- **Persistence:** Databricks Delta Tables (via `databricks-sql-connector`).
- **AI Orchestration:** Databricks Agent Bricks serving endpoints + Custom Orchestrator.

### Core Architecture

1.  **Orchestrator (`backend/services/orchestrator.py`):** The brain of the system. It receives user requests, decomposes them into parallel sub-tasks, assigns them to specialized agents (Researcher, Analyst, Writer), and manages the lifecycle including human-in-the-loop checkpoints.
2.  **Delta Store (`backend/services/delta_store.py`):** Handles all persistence logic using Unity Catalog and Delta tables.
3.  **Agent Bricks (`backend/services/agent_bricks.py`):** Interfaces with Databricks Model Serving endpoints for agent execution.
4.  **Task Board:** A Kanban view synchronized with the agent state (To Do → In Progress → Awaiting Approval → Completed).

## Getting Started

### Prerequisites

- Python 3.11+
- Node.js & npm
- Databricks Workspace access with Model Serving enabled.
- A `.env` file in `backend/` (see `.env.example`).

### Running the Project

Use the provided development script to start both the frontend and backend servers:

```bash
# From the project root
./scripts/dev.sh
```

- **Frontend:** [http://localhost:5173](http://localhost:5173)
- **Backend API:** [http://localhost:8000/docs](http://localhost:8000/docs) (Swagger UI)

### Building for Production

```bash
# Frontend
cd frontend
npm run build

# Backend (Standard Uvicorn deployment)
cd backend
uvicorn main:app --host 0.0.0.0 --port 8000
```

## Development Conventions

- **State Management:** Use Zustand in the frontend for task and chat state (`frontend/src/store/taskStore.ts`).
- **Data Models:** All shared structures (Tasks, Messages, SubTasks) must be defined in `backend/models.py`.
- **Styling:** Use Tailwind CSS for rapid prototyping and Lucide-react for icons.
- **Persistence:** Always use `delta_store` for data access to ensure consistency with Databricks tables.
- **Agents:** New agents should be added to the `agent_registry` in `Orchestrator` and mapped to their corresponding Databricks serving endpoints.

## Project Structure

- `backend/`: FastAPI application, routers, models, and core services.
- `frontend/`: React application with Vite.
- `docs/`: Brainstorming and architectural design documents.
- `scripts/`: Development and setup scripts.
