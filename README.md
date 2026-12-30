# VERITAS AI

**Evidence-Driven Multi-Agent Debate, Adaptive Verification and Consensus Intelligence**

> *Core philosophy: Agreement is not proof. Every claim must be traceable, every source must be accountable, and every verdict must be explainable.*

## Architecture Overview

VERITAS AI is a modular monolithic platform designed to host independently developed AI verification agents (**Researcher**, **Adversarial Challenger**, and **Evidence Verification**). This repository provides the complete backend, database, security, verification infrastructure, and frontend SaaS workspace—while keeping agent reasoning strictly decoupled behind standardized integration contracts.

### Backend (`backend/`)
- **FastAPI** + **Pydantic v2** + **SQLAlchemy 2.0 (async)** + **Alembic**
- **PostgreSQL 16 + pgvector** for relational & vector-ready evidence storage
- **Redis + Celery** for caching and background tasks
- **Argon2** password hashing & **JWT** access/refresh token rotation with revocation
- **4 Core Verification Infrastructure Modules**:
  1. **Proof-Carrying Answers** (`claim_evidence` provenance & traceability)
  2. **Copy Check** (SHA-256 content hashing, canonical URL normalization, duplicate-source groups)
  3. **Chain Check** (claim dependency DAG, cycle prevention, downstream re-evaluation flags)
  4. **Adaptive Debate** (uncertainty, sufficiency, contradiction counts, round history)
- **Agent Integration Boundary** (`backend/app/integrations/agents/`): Contracts, schemas, adapter registry, and explicit `503 Not Configured` responses until external agents are connected.

### Frontend (`frontend/`)
- **React 18 + TypeScript + Vite + Tailwind CSS**
- **TanStack Query** for API state management, **React Router**, **React Hook Form + Zod**, **Framer Motion**

## Quick Start (Docker Compose)

1. Copy the environment template:
   ```bash
   cp .env.example .env
   ```
2. Update `SECRET_KEY` in `.env` with a strong random value.
3. Start all services (PostgreSQL + pgvector, Redis, Backend API, Celery Worker, Frontend):
   ```bash
   docker compose up --build
   ```
4. Access the application:
   - Frontend: http://localhost:5173
   - Backend API & OpenAPI Docs: http://localhost:8000/docs

## Local Development (Without Docker)

### Backend
```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate | Linux/macOS: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

### Running Tests
```bash
cd backend
pytest -v
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## Agent Integration

See [backend/app/integrations/agents/README.md](backend/app/integrations/agents/README.md) for the complete contract specification, registration guide, and error handling protocol.
