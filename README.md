# WorkFlow

**AI-Powered, Role-Based Employee Task & Accountability Platform**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Stack: React + Express + SQLite](https://img.shields.io/badge/Stack-React%20%2B%20Express%20%2B%20SQLite-green.svg)](PROJECT_STRUCTURE.md)

> Replace spreadsheets and chat chaos with one transparent system — every task, log, and status change is tracked, timestamped, and AI-verified.

---

## The Problem We Solve

Small and mid-sized businesses lose **30–40% of manager time** chasing updates. Tasks live in spreadsheets, WhatsApp, and email — with **no proof of work** and **no audit trail**. WorkFlow gives managers real visibility and gives employees clarity, while an LLM flags vague or mismatched daily logs before they waste anyone's time.

| Pain | WorkFlow Answer |
|------|-----------------|
| No single source of truth | Central task board per team |
| Zero accountability | Daily work logs + full audit trail |
| Managers flying blind | Real-time dashboard + AI briefing |
| Lost history | Immutable audit events |
| Bluffing on "done" | **AI work-log verification** with confidence scores |

---

## Live Demo (3-Minute Judge Flow)

1. **Sign in** with your account (set `MANAGER_EMAIL` / `MANAGER_PASSWORD` in `server/.env`, or use **Register**)
2. Open **Team Briefing** → one-click AI summary of who's behind and at risk
3. **Assign a task** to an employee with deadline & priority
4. **Sign in as Employee** (optional second account from `.env` or register as employee)
5. Submit a **daily work log** (try a vague one vs detailed one — see AI flags)
6. Back as Manager → review **flagged logs** and **audit trail**

---

## Features

### Core (MVP)

- **Role-based access** — Manager vs Employee (JWT)
- **Task management** — assign, priority, deadline, status
- **Daily work logs** — tied to tasks with timestamps
- **AI work-log verification** — confidence score, issues, advisory summary
- **Manager AI briefing** — "Where's My Team?" plain-English summary
- **Audit trail** — every create/update logged with actor + time
- **Overdue visibility** — badges and filters on dashboard

### Stretch (implemented where noted)

- Demo mode works **without OpenAI key** (heuristic fallback)
- Responsive UI for mobile managers on the floor

---

## Tech Stack

| Layer | Choice | Why |
|-------|--------|-----|
| Frontend | React 18 + Vite + TypeScript + Tailwind | Fast dev, polished UI |
| Backend | Node.js + Express + TypeScript | Simple REST, easy AI integration |
| Database | SQLite (better-sqlite3) | Single file — no DB server install |
| AI | Groq (Llama 3.3 70B) | Log verification + manager summary |
| Auth | JWT + bcrypt | Role claims in token |

See [PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md) for folder layout and [Architecture](#architecture) below.

---

## Quick Start

### Prerequisites

- Node.js 18+ (no database server to install)

### 1. Clone & install

```bash
git clone <your-repo-url>
cd workflow-hackathon
npm run install:all
```

### 2. Configure environment

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

**server/.env**

```env
PORT=5000
JWT_SECRET=change-me-in-production
GROQ_API_KEY=gsk_...   # from https://console.groq.com/keys
GROQ_MODEL=llama-3.3-70b-versatile
```

**client/.env**

```env
VITE_API_URL=http://localhost:5000/api
```

### 3. Seed & run

```bash
npm run seed
npm run dev
```

- Frontend: http://localhost:5173  
- API: http://localhost:5000/api/health  

---

## API Overview

| Method | Endpoint | Role | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | — | Register (manager/employee) |
| POST | `/api/auth/login` | — | Login, returns JWT |
| GET | `/api/tasks` | both | List tasks (scoped by role) |
| POST | `/api/tasks` | manager | Create task |
| PATCH | `/api/tasks/:id` | both | Update status (rules apply) |
| POST | `/api/logs` | employee | Submit work log (+ AI verify) |
| GET | `/api/logs` | manager | Team logs |
| POST | `/api/ai/briefing` | manager | Team AI summary |
| GET | `/api/audit` | manager | Audit trail |

---

## Architecture

```mermaid
flowchart TB
    subgraph Client
        UI[React SPA]
    end
    subgraph Server
        API[Express REST]
        AI[AI Service]
        AUD[Audit Service]
    end
    DB[(SQLite file)]
    LLM[Groq API]

    UI -->|JWT| API
    API --> DB
    API --> AI
    API --> AUD
    AI -->|optional| LLM
    AUD --> DB
```

**Trust model:** All AI outputs are **advisory** — humans confirm before status changes affect accountability records.

---

## Business Impact

- **Managers** reclaim hours/week previously spent on follow-ups via AI briefing
- **Employees** get unambiguous priorities — less rework from miscommunication
- **Owners** retain audit history for performance reviews and dispute resolution
- **Estimated ROI:** For a 20-person team, cutting manager follow-up time by 25% ≈ **10+ hours/week** returned to revenue work

---

## Deployment

| Target | Suggestion |
|--------|------------|
| Frontend | Vercel / Netlify (`npm run build` in `client/`) |
| Backend | Render / Railway (`npm run start` in `server/`) |
| Database | SQLite file persists on disk (or copy `workflow.db` with deploy) |
| Secrets | `JWT_SECRET`, `GROQ_API_KEY` |

Set `VITE_API_URL` to your deployed API URL before building the client.

---

## Team & Hackathon

Built for the **AI Full Stack Hackathon** — optimized for accountability in non-technical SMB teams, not generic kanban.

---

## License

MIT — see [LICENSE](LICENSE).
