# PrintQ – Backend Context (`apps/api`)

## Stack

- NestJS + Node.js (TypeScript)
- PostgreSQL + Prisma
- Local disk storage for uploaded documents (`apps/api/storage/`) — Cloudflare R2 is a planned future adapter, not required.

## Run

```
npm run dev:api   # http://localhost:4000
```

- Runs in watch mode (`nest start --watch`).
- Health endpoint: `GET /health`.
- Requires PostgreSQL only once DB-backed features are enabled; scaffold runs without it.

## Planned modules

| Module | Responsibility |
|---|---|
| `auth` | Register/login (students + vendor), JWT sessions, role guards |
| `users` | Student/vendor profiles |
| `documents` | Upload, metadata, storage adapter (local now, R2 later), preview streaming |
| `pricing` | Print option validation and cost calculation |
| `orders` | Create order, mock payment confirmation, status transitions, history |
| `agent` | WebSocket gateway for Print Agent registration, job dispatch, status reports |
| `prisma` | Prisma client lifecycle |

## Planned REST endpoints (draft)

```
POST   /auth/register
POST   /auth/login
GET    /auth/me

POST   /documents            (multipart upload)
GET    /documents/:id/preview
GET    /documents/:id/file

POST   /pricing/quote         (pages, colour, sides, copies) -> price breakdown
POST   /orders                (documentId, printOptions) -> order (status paid after mock payment)
POST   /orders/:id/pay        (mock payment confirmation)
GET    /orders                (role-filtered)
GET    /orders/:id
PATCH  /orders/:id/approve    (vendor)
PATCH  /orders/:id/reject     (vendor, reason)
PATCH  /orders/:id/status     (agent/system transitions)
```

## Order states

`paid` → `approved` → `printing` → `completed`, and `paid` → `rejected`.
All transitions recorded in an order status history.

## Pricing (must match prototype)

| Mode | Single-sided | Double-sided |
|---|---|---|
| B&W | 5 | 4 |
| Colour | 15 | 12 |

`total = ratePerPage × pages × copies` in PKR.

## Storage

- Local driver: `<repo>/apps/api/storage/{documents,...}` (gitignored).
- Interface planned so Cloudflare R2 can be swapped in later without paid setup for local development.

## Print Agent channel (planned)

- WebSocket namespace/gateway for agents; agent authenticates with a token.
- Server sends `print_job` messages; agent replies `job_started`, `job_completed`, `job_failed`.
- Duplicate protection: order id as job id; DB state guard prevents re-dispatch of completed jobs.

## Current status

- Initialized NestJS app with `/health` and Prisma schema draft in `prisma/schema.prisma`.
- No database required to run the scaffold.
