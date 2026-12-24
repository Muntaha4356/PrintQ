# PrintQ – Architecture

## Repository layout

```
printq/
├── apps/
│   ├── prototype/        @printq/prototype  Vite + React + TS + Tailwind (demo)
│   ├── app/              @printq/app        Next.js + TS + Tailwind (actual frontend)
│   ├── api/              @printq/api        NestJS + Prisma (backend)
│   └── agent/            (Python)           Desktop Print Agent + venv
├── docs/                 Context & specifications (this folder)
├── scripts/              dev-agent.mjs, setup-agent.mjs
├── package.json          npm workspaces + root commands
└── README.md
```

`apps/agent` is **not** an npm workspace. It lives inside the monorepo for cohesion, but has its own Python virtual environment (`apps/agent/.venv`) and `requirements.txt`. Root scripts bridge it: `npm run setup:agent`, `npm run dev:agent`.

## Ports & URLs

| App | Dev URL |
|---|---|
| Prototype | http://localhost:5173 |
| Frontend app | http://localhost:3000 |
| Backend API | http://localhost:4000 |
| API health | http://localhost:4000/health |

## Target data flow

1. Student signs up / logs in on the Next.js app.
2. Student uploads a document and chooses print options.
3. Frontend asks API for price calculation; user pays through **mock payment** (later EasyPaisa/JazzCash sandbox).
4. API stores order as `paid`, document stored locally (`apps/api/storage`) — R2 is a future option.
5. Vendor dashboard lists paid orders, previews the document, then approves or rejects.
6. On approval, API sends the job over WebSocket to the connected Print Agent.
7. Print Agent downloads the document, prints it through the OS print system, and reports `printing` → `completed` (or `failed`) back to the API.
8. Student sees live order status.

## Shared concepts

- **Order statuses**: `paid`, `approved`, `printing`, `completed`, `rejected` (plus internal `failed` for agent errors).
- **Pricing**: `ratePerPage(color, sides) × pages × copies`, all in PKR. See `docs/PROTOTYPE.md`.
- **Print job id**: order id; the agent deduplicates by persisted job ids to prevent double printing.
- **Document formats**: `pdf`, `docx`, `pptx`. Prototype demonstrates pdf/docx/pptx metadata; PDF preview is the primary path.

## Development rules

- Only free/open-source tools.
- Every subsystem runs locally.
- No secrets in repo; use `.env` files (gitignored).
- Keep prototype (`apps/prototype`) independent of the real apps; they share concepts, not code, for now.
