<div align="center">

# VERITAS AI

**Evidence-Driven Multi-Agent Debate, Adaptive Verification & Consensus Intelligence Platform**

> *"Agreement is not proof. Every claim must be traceable, every source must be accountable, and every verdict must be explainable."*

<p>
  <a href="https://veritas-ai-sigma-lime.vercel.app/">
    <img src="https://img.shields.io/badge/Live_Demo-VERITAS_AI-2563EB?style=for-the-badge&logo=vercel&logoColor=white" alt="Live Demo" />
  </a>
  <a href="#-api-reference">
    <img src="https://img.shields.io/badge/API-FastAPI_v1-009688?style=for-the-badge&logo=fastapi&logoColor=white" alt="FastAPI" />
  </a>
  <a href="#-quick-start">
    <img src="https://img.shields.io/badge/Frontend-React_+_Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="React + Vite" />
  </a>
  <a href="#-testing--quality">
    <img src="https://img.shields.io/badge/Tests-11%2F11_Passing-16A34A?style=for-the-badge&logo=pytest&logoColor=white" alt="Pytest" />
  </a>
</p>

<p>
  <img src="https://img.shields.io/badge/Python-3.12+-3776AB?style=flat-square&logo=python&logoColor=white" alt="Python" />
  <img src="https://img.shields.io/badge/TypeScript-5.7-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/PostgreSQL_16-pgvector-4169E1?style=flat-square&logo=postgresql&logoColor=white" alt="PostgreSQL" />
  <img src="https://img.shields.io/badge/Redis_7-Celery_5.4-DC382D?style=flat-square&logo=redis&logoColor=white" alt="Redis" />
  <img src="https://img.shields.io/badge/Auth-Argon2id_%2B_JWT_%2B_Google-7C3AED?style=flat-square&logo=google&logoColor=white" alt="Auth" />
  <img src="https://img.shields.io/badge/Deploy-Vercel_Services-000000?style=flat-square&logo=vercel&logoColor=white" alt="Vercel" />
</p>

<p>
  <a href="#-overview"><strong>Overview</strong></a> ·
  <a href="#-architecture"><strong>Architecture</strong></a> ·
  <a href="#-core-verification-mechanisms"><strong>Mechanisms</strong></a> ·
  <a href="#-key-features"><strong>Features</strong></a> ·
  <a href="#-api-reference"><strong>API</strong></a> ·
  <a href="#-quick-start"><strong>Quick Start</strong></a> ·
  <a href="#-deployment"><strong>Deployment</strong></a>
</p>

</div>

---

## 🔍 Overview

**VERITAS AI** is a production-oriented, modular monolithic platform engineered for evidence-driven claim decomposition, adversarial multi-agent debate, duplicate-source detection, claim dependency tracking, and explainable verdict synthesis.

### Multi-Developer Architectural Boundary

| Responsibility | Scope |
| :--- | :--- |
| **Core Platform (This Repo)** | Auth (Email/Password + Google OAuth), RBAC, project/query workspace, PostgreSQL + `pgvector` persistence, audit logs, verification infrastructure, REST API (`/api/v1`), and React SaaS UI. |
| **External AI Agents (Independent)** | **Researcher Agent**, **Adversarial Challenger Agent**, and **Evidence Verification Agent** connect via typed contracts in [`backend/app/integrations/agents/`](backend/app/integrations/agents/README.md). |
| **Zero Simulated Intelligence** | No fabricated verdicts, evidence, or debate rounds. Unconnected agents explicitly return `503 Service Unavailable` (`agent_not_configured`), and the UI displays individual per-agent connection states. |

---

## 🏗 Architecture

```text
+-------------------------------------------------------------------------+
|               Frontend (React 18 · TypeScript · Vite)                   |
|   Light Glassmorphism · 3D Stage · TanStack Query · React Hook Form     |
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
|  Auth (+ Google OAuth)      |               |  AgentContract (ABC)        |
|  Project · Query · Verify   |<------------->|  AgentRegistryAdapter       |
|  Async SQLAlchemy 2.0 ORM   |               |  (503 until registered)     |
+--------------+--------------+               +-----------------------------+
               |
     +---------+-------------------+
     v                             v
+--------------------------+  +--------------------------+
| PostgreSQL 16 + pgvector |  |   Redis 7 + Celery       |
| SQLite for local/testing |  |   Broker & Result Store  |
+--------------------------+  +--------------------------+
```

---

## 🧠 Core Verification Mechanisms

<table>
  <tr>
    <td width="50%">
      <strong>1. Proof-Carrying Answers</strong><br/>
      Links every decomposed <code>Claim</code> to supporting, contradicting, or neutral <code>Evidence</code> passages with source provenance, citations, confidence scores, and SHA-256 passage hashes.
    </td>
    <td width="50%">
      <strong>2. Copy Check</strong><br/>
      Canonicalizes URLs (stripping <code>utm_*</code>, <code>fbclid</code>, <code>gclid</code>) and hashes normalized content with SHA-256 to group exact duplicates under a shared <code>duplicate_group_id</code>.
    </td>
  </tr>
  <tr>
    <td width="50%">
      <strong>3. Chain Check</strong><br/>
      Maintains a directed acyclic graph (DAG) of <code>ClaimDependency</code> edges with BFS cycle prevention and automatic downstream <code>re_evaluation_required</code> flags.
    </td>
    <td width="50%">
      <strong>4. Adaptive Debate Infrastructure</strong><br/>
      Stores uncertainty scores, evidence sufficiency, contradiction counts, and round-by-round <code>DebateMessage</code> revisions (<code>position_before → position_after</code>).
    </td>
  </tr>
</table>

---

## ✨ Key Features

- **Authentication & Security**
  - Registration with **First Name**, **Last Name**, **Contact Number** (country code selector), **Email**, **Confirm Password**, and live **Password Strength Meter**.
  - **Sign up / Sign in with Google** powered by Google Identity Services with server-side ID-token verification (`aud`, `iss`, `email_verified`).
  - **Argon2id** password hashing, short-lived JWT access tokens, rotating refresh tokens with reuse detection, RBAC, and immutable `audit_logs`.
- **Upgraded New Verification Workspace**
  - Searchable & filterable **Project Selection** (plus **Continue without a project** standalone mode) and **Quick Create Project** card with category & tags.
  - 10 verification categories, priority (`Low`/`Normal`/`High`), research depth (`Standard`/`Detailed`/`Comprehensive`), preferred evidence type, background context, and example multi-part query templates.
  - **Supplied Source URLs** with HTTP/HTTPS validation, duplicate prevention, and explicit `pending_agent_retrieval` state.
  - **Verification Readiness Panel**, `Idempotency-Key` duplicate-submission protection, and individual **3-Agent Connection Status** badges.
- **Enterprise SaaS Frontend**
  - Crisp light glassmorphism UI with an interactive 3D verification engine hero, tilt cards, collapsible desktop sidebar, responsive mobile drawer, and `prefers-reduced-motion` accessibility.

---

## 📡 API Reference

Interactive Swagger docs are served at **`/docs`** and ReDoc at **`/redoc`**.

<details>
<summary><strong>Click to expand all <code>/api/v1</code> endpoint groups</strong></summary>

| Domain | Endpoints |
| :--- | :--- |
| **Root & Health** | `GET /` · `GET /api/v1/health` · `GET /api/v1/health/ready` |
| **Authentication** | `POST /auth/register` · `POST /auth/login` · `POST /auth/google` · `POST /auth/refresh` · `POST /auth/logout` · `GET /auth/me` |
| **Users** | `GET /users/me` · `PATCH /users/me` · `POST /users/me/password` |
| **Projects** | `POST /projects` · `GET /projects` · `GET /projects/{id}` · `PATCH /projects/{id}` · `DELETE /projects/{id}` |
| **Queries** | `POST /queries` *(supports `Idempotency-Key`)* · `GET /queries` · `GET /queries/{id}` · `GET /queries/{id}/status` · `GET /queries/{id}/results` |
| **Claims & Chain Check** | `GET /queries/{id}/claims` · `GET /queries/{id}/claims/graph` · `POST /claims/dependencies` · `GET /claims/{id}` |
| **Evidence & Copy Check** | `GET /claims/{id}/evidence` · `GET /evidence` · `GET /evidence/{id}` · `GET /evidence/duplicates` |
| **Debates & Verdicts** | `GET /queries/{id}/debate` · `GET /debates/{id}` · `GET /debates/{id}/messages` · `GET /queries/{id}/verdict` · `GET /verdicts/{id}` |
| **History & Audit** | `GET /history` · `GET /history/{id}` · `GET /history/audit` |
| **Agent Integration** | `GET /agents/status` · `POST /agents/{role}/execute` |

</details>

<details>
<summary><strong>Click to expand Repository Structure</strong></summary>

```text
.
├── backend/
│   ├── app/
│   │   ├── api/v1/endpoints/      # Auth, Users, Projects, Queries, Claims, Evidence, Debates, Verdicts, History, Agents, Health
│   │   ├── core/                  # Config, Security, Async DB (SQLite/Postgres + NullPool), Logging, Exceptions, Middleware
│   │   ├── integrations/agents/   # AgentContract, Pydantic schemas, AgentRegistryAdapter, Integration README
│   │   ├── models/                # SQLAlchemy 2.0 models (Users, Projects, Queries, Claims, Sources, Evidence, Debates, Verdicts, Audit)
│   │   ├── repositories/          # Async data-access layer
│   │   ├── schemas/               # Pydantic v2 validation & response contracts
│   │   ├── services/              # AuthService (+ Google OAuth), ProjectService, QueryService, VerificationService
│   │   ├── workers/               # Celery app & tasks
│   │   └── main.py                # FastAPI ASGI application entrypoint (app.main:app)
│   ├── migrations/                # Alembic migrations (0001 → 0003)
│   ├── tests/                     # Isolated async Pytest suite
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/3d/         # Interactive HeroVerification3D stage
│   │   ├── components/auth/       # GoogleSignInButton (Google Identity Services)
│   │   ├── components/ui/         # Glass cards, TiltCard3D, StatusBadge, AgentDisconnectedBanner, VeritasLogo
│   │   ├── hooks/                 # AuthProvider & useAuth
│   │   ├── layouts/               # Collapsible DashboardLayout
│   │   ├── pages/                 # Landing, Auth, Dashboard, New Verification, Workspace, Evidence, Verdict, History, Settings
│   │   ├── services/              # Centralized apiClient (relative /api/v1 + JWT refresh) & veritasApi
│   │   └── types/                 # Synchronized TypeScript API types
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
├── .github/workflows/ci.yml       # CI pipeline (Ruff, Pytest, TypeScript & Vite build)
├── .env.example                   # Environment template
├── docker-compose.yml             # Full-stack local orchestration
└── vercel.json                    # Vercel Services multi-service config
```

</details>

---

## 🚀 Quick Start

<details open>
<summary><strong>Option 1: Local Development (PowerShell / Bash)</strong></summary>

#### 1. Backend (`http://127.0.0.1:8000`)
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1   # Linux/macOS: source .venv/bin/activate
pip install -r requirements.txt
.\.venv\Scripts\uvicorn.exe app.main:app --host 127.0.0.1 --port 8000 --reload
```
> By default, setting `DATABASE_URL=sqlite+aiosqlite:///./veritas_local.db` in `backend/.env` lets you run locally without installing PostgreSQL or Redis.

#### 2. Frontend (`http://localhost:5173`)
```powershell
cd frontend
npm install
npm run dev
```

</details>

<details>
<summary><strong>Option 2: Docker Compose (PostgreSQL + pgvector + Redis)</strong></summary>

```bash
cp .env.example .env
# Set a strong SECRET_KEY in .env
docker compose up --build
```
- **Frontend**: `http://localhost:5173`
- **Backend Swagger UI**: `http://localhost:8000/docs`

</details>

<details>
<summary><strong>Option 3: Google OAuth Setup (Sign in / Sign up with Google)</strong></summary>

1. Create an **OAuth 2.0 Client ID (Web application)** in [Google Cloud Console → Credentials](https://console.cloud.google.com/apis/credentials).
2. Add your **Authorized JavaScript origins** (no trailing slash):
   - `http://localhost:5173`
   - `http://127.0.0.1:5173`
   - `https://veritas-ai-sigma-lime.vercel.app`
3. Add the **same Client ID** to:
   - `backend/.env`: `GOOGLE_CLIENT_ID=<your-client-id>.apps.googleusercontent.com`
   - `frontend/.env`: `VITE_GOOGLE_CLIENT_ID=<your-client-id>.apps.googleusercontent.com`
4. Restart both servers (or add both variables in Vercel and redeploy).

</details>

---

## ☁️ Deployment

This repository includes a root [`vercel.json`](vercel.json) configured for **Vercel Services**:
- `backend/` (`framework: "fastapi"`, `entrypoint: "app.main:app"`) handles `/api` and `/api/(.*)`.
- `frontend/` (`framework: "vite"`) serves the React SPA for `/(.*)`.
- The backend automatically normalizes `postgres://` / `postgresql://` URLs to `postgresql+asyncpg://`, translates `sslmode=require` for `asyncpg`, and enables `NullPool` on Vercel serverless.

**Required Vercel Environment Variables (Production):**
- `DATABASE_URL` — Cloud PostgreSQL connection string (`pgvector` enabled)
- `SECRET_KEY` — Strong random JWT signing secret
- `APP_ENV=production`
- `ALLOWED_ORIGINS=https://veritas-ai-sigma-lime.vercel.app`
- `GOOGLE_CLIENT_ID` & `VITE_GOOGLE_CLIENT_ID` *(for Google Sign-In)*

Run `alembic upgrade head` once against your cloud database after deploying.

---

## ✅ Testing & Quality

```bash
# Backend lint & isolated test suite (11/11 tests, no external DB/LLM required)
cd backend
ruff check app tests
pytest tests -v

# Frontend TypeScript check & production build
cd frontend
npm run build
```

---

## 🤝 Agent Integration

To connect the **Researcher**, **Adversarial Challenger**, and **Evidence Verification** agents, read [`backend/app/integrations/agents/README.md`](backend/app/integrations/agents/README.md) for the `AgentContract` ABC, payload schemas, registration via `get_agent_adapter()`, and error-handling protocol.
