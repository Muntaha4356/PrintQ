# PrintQ – Project Context

## What we are building

PrintQ is a web-based printing platform for a campus setup. A student uploads a document, picks print settings, pays online, and the vendor reviews and approves the order. An approved job is sent to a desktop **Print Agent** on the vendor's computer, which prints the document on the connected printer.

## Goals (academic demonstration)

- Demonstrate the complete user journey: upload → configure → pay → vendor review → printing → completion.
- One student-facing website, one vendor dashboard, one vendor computer, one connected printer.
- One vendor in initial scope.
- PDF printing is the first supported format (DOCX/PPTX conversion via LibreOffice planned).
- Manual vendor approval before printing.
- Everything runs locally. No cloud deployment, paid APIs, subscriptions, or production infrastructure.

## Core decisions

| Decision | Choice |
|---|---|
| Repository | Single npm-workspaces monorepo with distinct app directories |
| Node packages | npm workspaces, hoisted `node_modules` |
| Prototype | Vite + React + TypeScript + Tailwind (mock data, localStorage) |
| Actual frontend | Next.js App Router + React + TypeScript + Tailwind |
| Backend | NestJS + Node.js + PostgreSQL + Prisma |
| Print Agent | Python desktop app, isolated venv in `apps/agent/.venv` |
| Payments | Mock payment screen in prototype; EasyPaisa/JazzCash sandbox planned later (no live/paid gateway) |
| Document storage | Local storage first (`apps/api/storage`), Cloudflare R2 planned but not required |
| Agent ↔ backend | Secure WebSocket channel (planned) |
| Cost | Free & open-source only |

## Order lifecycle (shared vocabulary)

```
unpaid (not used in prototype UI)
paid        → "Awaiting vendor approval"   (student has paid, vendor must review)
approved    → "Approved – queued for printer" (sent to Print Agent)
printing    → "Printing"                   (agent is printing)
completed   → "Completed"                  (printed and handed off)
rejected    → "Rejected"                   (vendor declined the order)
```

## Ports

| Service | Port |
|---|---|
| Prototype (Vite) | 5173 |
| Frontend app (Next.js) | 3000 |
| Backend API (NestJS) | 4000 |
| Print Agent | desktop app (connects to API at ws://localhost:4000) |

## Run commands

- `npm install` – install all JS workspace dependencies
- `npm run setup:agent` – create Python venv and install agent requirements
- `npm run dev:prototype` – prototype demo
- `npm run dev:app` – actual frontend
- `npm run dev:api` – NestJS backend
- `npm run dev:agent` – Python Print Agent

## Conventions

- Shared pricing rules are documented in `docs/PROTOTYPE.md` and must stay consistent with the backend.
- Keep each subsystem's context in `docs/` up to date.
- No paid services, no cloud deploys, no live payment gateways in this stage.
- Keep modules small and separated; do not put prototype logic into the real frontend.
