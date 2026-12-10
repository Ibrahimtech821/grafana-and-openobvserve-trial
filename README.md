# MonitorStack

A full-stack Task Manager application built with **FastAPI** (PostgreSQL + SQLAlchemy) and **React** (Vite), set up for observability experimentation with OpenTelemetry and Grafana.

## Project Structure

- `backend/` — FastAPI layered API (`routers.py`, `services.py`, `repositories.py`, `models.py`, `schemas.py`, `databaseconfigure.py`)
- `frontend/` — React + Vite UI (`src/App.jsx`)

## Getting Started

### Backend

```bash
cd backend
python -m venv venv
# Windows (PowerShell):
.\venv\Scripts\Activate.ps1
# macOS/Linux:
# source venv/bin/activate

pip install -r requirements.txt
uvicorn main:app --reload
```

> Note: Update `DATABASE_URL` in `backend/databaseconfigure.py` if your PostgreSQL instance uses different credentials or port (default: `postgresql://postgres:postgres@localhost:5433/demo_db`).

### Frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend runs on `http://localhost:5173` and connects to the backend at `http://localhost:8000`.
