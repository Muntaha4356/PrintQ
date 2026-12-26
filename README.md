# PrintQ

PrintQ is a web-based printing platform for campuses: students upload documents, pay online, and a connected vendor prints the copies through a desktop Print Agent.

This is an academic demonstration project using only free and open-source tools. There is no cloud deployment, no paid API, and no real payment gateway integration at this stage.

## Monorepo layout

```
printq/
├── apps/
│   ├── prototype/   # Self-contained demo prototype (Vite + React + TS + Tailwind)
│   ├── app/         # Actual frontend – student site + vendor dashboard (Next.js)
│   ├── api/         # Backend API (NestJS + Prisma + PostgreSQL)
│   └── agent/       # Desktop Print Agent (Python, own venv)
├── docs/            # Project context and subsystem documentation
├── scripts/         # Dev/setup helper scripts
└── package.json     # npm workspaces + root scripts
```

See `docs/ARCHITECTURE.md` for the full layout and data flow.

## Prerequisites

- Node.js 20+ and npm (workspaces)
- Python 3.11+ (3.14 tested) with tkinter
- PostgreSQL (for the backend once DB features are wired)
- LibreOffice (for DOCX/PPTX → PDF conversion, later)

## Run commands (from repo root)

| Command | What it starts | URL |
|---|---|---|
| `npm install` | Installs all JS workspace dependencies (if `NODE_ENV=production` is set, use `npm install --include=dev`) | – |
| `npm run setup:agent` | Creates `apps/agent/.venv` and installs Python deps | – |
| `npm run dev:prototype` | Demo prototype (Vite) | http://localhost:5173 |
| `npm run dev:app` | Actual frontend (Next.js) | http://localhost:3000 |
| `npm run dev:api` | Backend API (NestJS) | http://localhost:4000 |
| `npm run dev:agent` | Desktop Print Agent (Python) | desktop window |

From `apps/api` (after `DATABASE_URL` is set and migrations are applied with `npx prisma migrate deploy`):

| Command | What it does |
|---|---|
| `npx prisma db seed` | Creates one demo vendor + two demo students (password `password123`) and 5 sample orders across every status, so the frontend has real data to show once it's wired to the backend |

From the repo root, once the API is running:

| Command | What it does |
|---|---|
| `BASE_URL=http://localhost:4000 ./scripts/smoke-test.sh` | Curl-based end-to-end test of every backend endpoint (auth, users, documents, pricing, orders, agent) |

## Current status

- **Prototype** – functional end-to-end demo with sample users, documents, orders, mock payments, vendor approval and printing status simulation.
- **Frontend (`app`)** – prototype converted to Next.js (student portal + vendor console, marketing site, optional login/signup) with the Golden Fairy theme (see `docs/STYLES.md`). Uses local mock state until the backend is wired.
- **Backend (`api`)** – initialized NestJS scaffold with health endpoint and Prisma schema.
- **Print Agent (`agent`)** – initialized Python desktop scaffold (printer detection, WebSocket client skeleton, duplicate-job guard).

## Documentation

All context lives in `docs/`:

- `docs/PROJECT_CONTEXT.md` – goals, scope, decisions
- `docs/ARCHITECTURE.md` – monorepo structure, ports, data flow
- `docs/PROTOTYPE.md` – prototype spec, mock data, pricing, order states
- `docs/FRONTEND.md` – actual frontend context
- `docs/BACKEND.md` – API context, Prisma schema, endpoints
- `docs/AGENT.md` – Print Agent context and protocol
- `docs/PAYMENTS.md` – mock payment approach and future gateway notes
- `docs/STYLES.md` – Golden Fairy theme (frontend) + Midnight Bloom (prototype), sticker usage and shadcn setup
