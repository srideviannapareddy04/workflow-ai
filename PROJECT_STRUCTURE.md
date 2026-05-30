# WorkFlow — Project Structure

```
workflow/
├── README.md
├── LICENSE
├── CONTRIBUTING.md
├── PROJECT_STRUCTURE.md
├── package.json
├── .gitignore
│
├── client/                   # React + Vite frontend
│   └── src/
│       ├── components/
│       ├── context/
│       ├── lib/
│       └── pages/
│
└── server/                   # Express API
    ├── data/                 # SQLite database (workflow.db, gitignored)
    └── src/
        ├── index.ts
        ├── config/db.ts      # init SQLite
        ├── db/               # schema + queries
        │   ├── index.ts
        │   └── types.ts
        ├── routes/
        ├── middleware/
        ├── services/         # AI (OpenAI)
        └── seed.ts
```

## Data storage

SQLite file at `server/data/workflow.db` — created automatically on first run. No MongoDB or external DB required.

## Data flow (AI verification)

```
Employee submits work log → POST /api/logs
    → SQLite loads task
    → AI service scores log
    → Row saved in work_logs
    → audit_events row inserted
    → Manager sees flagged logs
```
