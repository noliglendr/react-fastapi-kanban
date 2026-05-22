# React + FastAPI Kanban

A small full-stack Kanban board: FastAPI REST API, React (Vite) UI, and Docker Compose for local development.

## Prerequisites

- **[Docker](https://docs.docker.com/get-docker/)** (Docker Desktop or Engine) with **Compose v2** (`docker compose` in the terminal)
- No local Node.js or Python required if you use Docker only

Optional (for running services outside Docker):

- **Python 3.12+**
- **Node.js 22+** and npm

## Run with Docker

From the project root:

```bash
docker compose up --build
```

Wait until both containers are up (the backend healthcheck must pass before the frontend starts). Stop with `Ctrl+C`, or run in the background with `-d` and later `docker compose down`.

> Use **`docker compose up --build`**, not `docker compose run`. `run` starts a one-off container and does not start the full stack.

The frontend proxies `/api/*` to the backend on the internal Docker network.

## What to open in the browser

| What | URL |
|------|-----|
| **Kanban app** (main UI) | http://localhost:5173 |
| **API docs** (Swagger — try endpoints) | http://localhost:8000/docs |
| **API health check** | http://localhost:8000/health |

Use the app at **:5173** to add tasks, move them between columns, and delete them. Use **:8000/docs** if you want to exercise the API directly without the UI.

## Project structure

```
├── backend/          # FastAPI API + SQLite
├── frontend/         # React + Vite app
└── docker-compose.yml
```

## Local development (without Docker)

### Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Same browser URLs as above. The Vite dev server proxies `/api` to `http://localhost:8000`.

## Design trade-offs

These are intentional simplifications for a take-home / demo scope:

| Area | Choice | Trade-off |
|------|--------|-----------|
| **Storage** | SQLite file (`backend/tasks.db`) | Simple and persistent across restarts, but not suitable for multi-instance deployments without a shared database; no migrations tool |
| **Auth** | None | Anyone with API access can read/write all tasks; fine for localhost, not for production |
| **Drag-and-drop** | Not implemented | Status changes use a dropdown + PATCH; faster to build, less polished UX |
| **Frontend state** | Single `tasks` array in `App` | No React Query / Redux; local updates after each API call instead of optimistic UI or websockets |
| **Real-time** | None | Other clients do not see live updates; refresh or re-fetch would be needed |
| **Validation** | Basic (Pydantic + HTML `maxLength`) | No rich error UX on the frontend beyond a single error message |
| **Docker setup** | Dev-oriented (hot reload, bind mounts) | Convenient for development; images are not tuned for production (multi-stage builds, non-root user, etc.) |
| **API surface** | Four REST endpoints only | No pagination, filtering, or user-owned boards |
| **CORS** | Enabled for local dev origins | Must be tightened if the API is exposed publicly behind another host |

**Possible next steps:** PostgreSQL, JWT auth, drag-and-drop (e.g. `@dnd-kit`), optimistic updates, production Docker images, and automated tests.
