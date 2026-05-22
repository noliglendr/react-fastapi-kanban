# React + FastAPI Kanban

Monorepo with a FastAPI backend and React (Vite) frontend.

## Project structure

```
├── backend/          # FastAPI API
├── frontend/         # React + Vite app
└── docker-compose.yml
```

## Local development

### Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

API: http://localhost:8000  
Docs: http://localhost:8000/docs

### Frontend

```bash
cd frontend
npm install
npm run dev
```

App: http://localhost:5173

API requests from the frontend can use the `/api` proxy (see `frontend/vite.config.ts`).

### Docker Compose

```bash
docker compose up --build
```

- Frontend: http://localhost:5173
- Backend: http://localhost:8000
