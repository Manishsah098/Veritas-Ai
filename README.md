# VERITAS AI

**Evidence-Driven Multi-Agent Debate, Adaptive Verification & Consensus Intelligence Platform**

> *"Agreement is not proof. Every claim must be traceable, every source must be accountable, and every verdict must be explainable."*

---

## Overview

**VERITAS AI** is a production-oriented, modular monolithic platform engineered to support evidence-driven claim decomposition, adversarial multi-agent debate, duplicate-source detection, claim dependency analysis, and explainable verdict synthesis.

### Architectural Boundary (Multi-Developer Design)

VERITAS AI enforces a strict separation between **platform infrastructure** and **AI agent reasoning**:

- **This Repository (Core Platform)**: Provides authentication, authorization, project/query management, normalized PostgreSQL + `pgvector` persistence, audit logging, verification infrastructure, REST APIs, and the React SaaS workspace.
- **External Agent Services (Independent Development)**: The **Researcher Agent**, **Adversarial Challenger Agent**, and **Evidence Verification Agent** are developed independently and plugged into the platform through standardized contracts in [`backend/app/integrations/agents/`](backend/app/integrations/agents/README.md).
- **Zero Simulated Intelligence**: The core platform never fabricates AI responses, evidence, debate rounds, or verdicts. When external agents are not registered, agent execution endpoints return an explicit `503 Service Unavailable` (`agent_not_configured`), and the UI clearly displays the disconnected state.

---

## System Architecture design system data

```text
+-------------------------------------------------------------------------+
|                        Frontend (React + TypeScript)                    |
|   Vite · Tailwind CSS · TanStack Query · React Router · Zod · RHF       |
+------------------------------------+------------------------------------+
                                     | HTTPS / JSON (JWT Bearer)
                                     v
+-------------------------------------------------------------------------+
|                     FastAPI Backend (/api/v1)                           |
|  Middleware: RequestContext · SecurityHeaders · RateLimit · SizeLimit   |
+------------------------------------+------------------------------------+
                                     |
          +--------------------------+--------------------------+
          v                                                     v
+-----------------------------+               +-----------------------------+
|     Domain Services         |               |  Agent Integration Boundary |
|  Auth · Project · Query     |               |  AgentContract (ABC)        |
|  VerificationService        |<------------->|  AgentRegistryAdapter       |
|  Repositories (Async ORM)   |               |  (503 until registered)     |
+--------------+--------------+               +-----------------------------+
               |
     +---------+-------------------+
     v                             v
+--------------------------+  +--------------------------+
| PostgreSQL 16 + pgvector |  |   Redis 7 + Celery       |
| 13 Normalized Tables     |  |   Broker & Result Store  |
+--------------------------+  +--------------------------+
```

---

## Core Verification Mechanisms

1. **Proof-Carrying Answers**
   - Binds each decomposed `Claim` to one or more `Evidence` passages via `ClaimEvidence` associations (`supporting`, `contradicting`, `neutral`).
   - Tracks source provenance, citation references, confidence scores, and passage SHA-256 hashes.
2. **Copy Check**
   - Performs canonical URL normalization (stripping tracking parameters such as `utm_*`, `fbclid`, `gclid`, normalizing hosts/paths) and SHA-256 content hashing.
   - Automatically groups exact-hash duplicates under a shared `duplicate_group_id` and provides a `NearDuplicateDetector` protocol interface for future semantic similarity.
3. **Chain Check**
   - Maintains a directed acyclic graph (DAG) of `ClaimDependency` edges (`foundational`, `causal`, `temporal`, `definitional`, `supporting`).
   - Enforces BFS cycle prevention on dependency creation and automatically flags downstream claims (`re_evaluation_required = true`) when a foundational claim's status changes.
4. **Adaptive Debate Infrastructure**
   - Persists claim uncertainty scores, evidence sufficiency metrics, contradiction counts, investigation statuses, and round-by-round `DebateMessage` records (`position_before` -> `position_after`, `evidence_references`, `execution_metadata`).

---

## Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Backend** | Python 3.12+, FastAPI, SQLAlchemy 2.0 (async), Pydantic v2, Alembic, Structlog |
| **Database & Vector** | PostgreSQL 16, `pgvector` (1536-dim vector-ready evidence column), `asyncpg` |
| **Caching & Workers** | Redis 7, Celery 5.4 |
| **Security** | Argon2id (`argon2-cffi`), JWT access & refresh-token rotation (`PyJWT`), RBAC |
| **Frontend** | React 18, TypeScript, Vite, Tailwind CSS, TanStack Query, React Router, React Hook Form, Zod, Framer Motion |
| **DevOps & QA** | Docker, Docker Compose, Nginx, Pytest, `pytest-asyncio`, `aiosqlite`, Ruff, GitHub Actions |

---

## Repository Structure

```text
.
├── backend/
│   ├── app/
│   │   ├── api/v1/endpoints/      # Versioned REST endpoints
│   │   ├── core/                  # Config, security, DB, logging, exceptions, middleware
│   │   ├── integrations/agents/   # Agent contracts, schemas, adapter registry, integration guide
│   │   ├── models/                # SQLAlchemy 2.0 models (Users, Projects, Queries, Claims, etc.)
│   │   ├── repositories/          # Async data access layer
│   │   ├── schemas/               # Pydantic v2 request/response schemas
│   │   ├── services/              # Auth, Project, Query, and Verification business logic
│   │   ├── workers/               # Celery app and background tasks
│   │   └── main.py                # FastAPI application factory
│   ├── migrations/                # Alembic migrations (0001_initial_schema)
│   ├── tests/                     # Isolated Pytest suite
│   ├── Dockerfile
│   ├── pyproject.toml
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/ui/         # Reusable UI primitives & status badges
│   │   ├── hooks/                 # Auth context & hooks
│   │   ├── layouts/               # Authenticated dashboard shell
│   │   ├── pages/                 # Landing, Auth, Dashboard, Verify, Workspace, Evidence, Verdict, History, Settings
│   │   ├── routes/                # Protected & public routing
│   │   ├── services/              # Centralized API client with automatic JWT refresh
│   │   └── types/                 # Synchronized TypeScript API contracts
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
├── .github/workflows/ci.yml       # Automated backend & frontend CI pipeline
├── .env.example                   # Environment variable template
└── docker-compose.yml             # Full-stack container orchestration
```

---

## API Surface (`/api/v1`)

Interactive OpenAPI documentation is available at `/docs` and ReDoc at `/redoc` when the backend is running.

- **Authentication**: `POST /auth/register`, `POST /auth/login`, `POST /auth/refresh`, `POST /auth/logout`, `GET /auth/me`
- **Users**: `GET /users/me`, `PATCH /users/me`, `POST /users/me/password`
- **Projects**: `POST /projects`, `GET /projects`, `GET /projects/{id}`, `PATCH /projects/{id}`, `DELETE /projects/{id}`
- **Queries**: `POST /queries`, `GET /queries`, `GET /queries/{id}`, `GET /queries/{id}/status`, `GET /queries/{id}/results`
- **Claims & Chain Check**: `GET /queries/{id}/claims`, `GET /queries/{id}/claims/graph`, `POST /claims/dependencies`, `GET /claims/{id}`
- **Evidence & Copy Check**: `GET /claims/{id}/evidence`, `GET /evidence`, `GET /evidence/{id}`, `GET /evidence/duplicates`
- **Debates & Verdicts**: `GET /queries/{id}/debate`, `GET /debates/{id}`, `GET /debates/{id}/messages`, `GET /queries/{id}/verdict`, `GET /verdicts/{id}`
- **History & Audit**: `GET /history`, `GET /history/{id}`, `GET /history/audit`
- **Agent Integration**: `GET /agents/status`, `POST /agents/{role}/execute`
- **Health**: `GET /health`, `GET /health/ready`

---

## Security Controls

- **Password Storage**: Argon2id hashing (`time_cost=3`, `memory_cost=65536`, `parallelism=4`).
- **Token Lifecycle**: Short-lived JWT access tokens + rotating refresh tokens stored as SHA-256 hashes with automatic reuse detection (revoking all user sessions if a rotated token is replayed).
- **Access Control**: Role-based access control (`user`, `researcher`, `admin`) and strict resource ownership validation on all project, query, claim, debate, and verdict endpoints.
- **HTTP Hardening**: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Cache-Control: no-store` on auth routes, strict CORS, request payload size limits, and per-IP sliding-window rate limiting.
- **Auditability**: Immutable `audit_logs` records for registration, login, logout, password changes, project mutations, query submissions, evidence attachments, and claim status transitions.

---

## Getting Started

### Option 1: Docker Compose (Recommended for Full Stack)

1. Copy the environment template and set a strong `SECRET_KEY`:
   ```bash
   cp .env.example .env
   ```
2. Build and start PostgreSQL (`pgvector`), Redis, Backend API, Celery Worker, and Frontend:
   ```bash
   docker compose up --build
   ```
3. Access the platform:
   - **Frontend**: `http://localhost:5173`
   - **Backend Swagger UI**: `http://localhost:8000/docs`

### Option 2: Local Development (Without Docker)

#### Backend
```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate
# Linux/macOS: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

#### Frontend
```bash
cd frontend
npm install
npm run dev
```

---

## Testing & Quality Checks

The backend test suite runs in complete isolation (no external LLM APIs, PostgreSQL, or Redis required) using an in-memory `aiosqlite` database:

```bash
# Backend lint & unit/integration tests
cd backend
ruff check app tests
pytest tests -v

# Frontend TypeScript check & production build
cd frontend
npm run build
```

---

## Agent Integration

To connect the **Researcher**, **Adversarial Challenger**, and **Evidence Verification** agents, refer to [`backend/app/integrations/agents/README.md`](backend/app/integrations/agents/README.md) for the `AgentContract` interface, `AgentInputPayload` / `AgentOutputPayload` schemas, registration via `get_agent_adapter()`, and error-handling conventions.
