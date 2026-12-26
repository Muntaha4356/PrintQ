# PrintQ – Backend Context (`apps/api`)

## Stack

- NestJS + Node.js (TypeScript)
- PostgreSQL + Prisma
- Local disk storage for uploaded documents (`apps/api/storage/`) — Cloudflare R2 is a planned future adapter, not required.
- All routes are mounted under the `/api` prefix except `GET /health`.

## Run

```
npm run dev:api        # http://localhost:4000
npx prisma migrate deploy   # from apps/api, applies prisma/migrations/
```

- Runs in watch mode (`nest start --watch`).
- Requires `DATABASE_URL`, `JWT_SECRET`, `AGENT_TOKEN` in `apps/api/.env` (see `.env.example`). In production (`NODE_ENV=production`) the server refuses to boot if `JWT_SECRET`/`AGENT_TOKEN` are unset or left at their dev-default values.
- Health endpoint: `GET /health` (not behind the `/api` prefix).

## Modules

| Module | Responsibility |
|---|---|
| `auth` | Register/login (student + single vendor), JWT sessions (custom HMAC token, not a library), logout/revocation |
| `users` | Student/vendor profile fields, print preferences, public vendor profile |
| `documents` | Upload, metadata, local storage adapter, preview streaming (short-lived preview token) |
| `pricing` | Print option validation and cost calculation |
| `orders` | Create order (mock payment), list/search, summary stats, status transitions, history |
| `agent` | WebSocket gateway (`/agent`) for the Print Agent: registration, job dispatch, status reports; also the agent-facing authenticated document download |
| `prisma` | Prisma client lifecycle + periodic `RevokedToken` cleanup |

## REST endpoints (implemented)

All paths below are relative to `/api` unless noted.

```
POST   /auth/register          {name,email,password,role,studentId?,phone?,department?,shopName?,printerName?}
POST   /auth/login              {email,password,role?}
GET    /auth/me                 (bearer)
POST   /auth/logout             (bearer) -> revokes the current JTI

GET    /users/me                (bearer)
PATCH  /users/me                (bearer) {name?,studentId?,department?,phone?,shopName?,printerName?,avatar?}
GET    /users/me/preferences    (bearer)
PATCH  /users/me/preferences    (bearer) {emailUpdates?,statusAlerts?,defaultColor?,defaultSides?,defaultCopies?}
                                 (defaultColor/defaultSides/defaultCopies are student-only)
GET    /vendor/profile          (bearer, any role) -> the single vendor's public profile

GET    /pricing/rates           -> { currency, rates }
POST   /pricing/quote           {pages,color,sides,copies} -> price breakdown

POST   /documents                (bearer, student, multipart `file` + optional `pages`)
GET    /documents/:id            (bearer; owner or any vendor)
GET    /documents/:id/preview-token   (bearer) -> { token, expiresIn: 90 }
GET    /documents/:id/preview?token=  (token OR bearer) -> inline file stream
GET    /documents/:id/file?agentToken=|x-agent-token header|bearer -> inline file stream (agent download)

POST   /orders                  (bearer, student) {documentId,color,sides,copies,paymentMethod} -> order (status PAID, mock payment created)
GET    /orders?status=&q=&page=&pageSize=   (bearer; students see only their own orders, vendor sees all)
                                 -> returns ALL matching orders when page/pageSize are both omitted
GET    /orders/summary          (bearer) -> counts per status, activeOrders, completedOrders, totalSpent, orderValue
                                 (totalSpent/orderValue both exclude REJECTED orders — kept as the same number under two names for API-consumer clarity)
GET    /orders/:id              (bearer; owner student or any vendor)
PATCH  /orders/:id/approve       (bearer, vendor) PAID -> APPROVED, dispatches to the connected Print Agent if one is online
PATCH  /orders/:id/reject        (bearer, vendor) {reason?} PAID -> REJECTED
PATCH  /orders/:id/status        (bearer, vendor) {status,note?} APPROVED->PRINTING|REJECTED, PRINTING->COMPLETED|REJECTED

GET    /agent/status            (bearer, vendor) -> { connected, printer, connectedAt, pendingJobs }
```

`GET /health` is the one unprefixed route: `{"status":"ok","service":"printq-api","time":"..."}`.

## Order states

`PAID` → `APPROVED` → `PRINTING` → `COMPLETED`, and `PAID` → `REJECTED`, `APPROVED`/`PRINTING` → `REJECTED`.
Every transition appends an `OrderEvent` (`actor`: `student` | `vendor` | `agent` | `system`) returned as `history` on the serialized order.

## Pricing (must match prototype)

| Mode | Single-sided | Double-sided |
|---|---|---|
| B&W | 5 | 4 |
| Colour | 15 | 12 |

`total = ratePerPage × pages × copies` in PKR.

## Storage

- Local driver: `<repo>/apps/api/storage/{documents,...}` (gitignored).
- Interface (`StorageAdapter`) is in place so a Cloudflare R2 adapter can be swapped in later without touching `documents`/`orders` logic.

## Documents

- Accepted formats: PDF, DOCX, PPTX (by file extension), 25 MB max.
- **PDF**: page count is read automatically via `pdf-lib` unless `pages` is supplied explicitly.
- **DOCX/PPTX**: there is currently no server-side or agent-side conversion to PDF. `pages` must be supplied explicitly by the caller for these formats, and the Print Agent sends the original DOCX/PPTX file straight to the OS print system (Windows' own DOCX/PPTX print handlers, where installed) — **PDF is the only format with a verified, tested print path end to end.** Treat DOCX/PPTX support as "accepted and stored, print output not guaranteed" until a conversion step (server-side with LibreOffice, or agent-side before printing) is implemented.

## Print Agent channel (implemented)

- `ws(s)://<host>/agent` — raw `ws` WebSocketServer sharing the HTTP server, not a Nest WebSocket gateway decorator.
- Agent → server: `{type:"register", token, printer}`, then `{type:"job_started"|"job_completed"|"job_failed", jobId, message?}`.
- Server → agent: `{type:"registered", printer, message}` or `{type:"register_failed", message}`; `{type:"print_job", jobId, orderId, fileName, downloadUrl, options:{color,sides,copies,pages}}`.
- On register, the server resends any order still `APPROVED` or `PRINTING` (recovers jobs interrupted by a previous disconnect) — duplicate-send protection is scoped per WebSocket connection, not global, so a genuine reconnect always gets a fresh resend of anything outstanding.
- `GET /agent/status` reports the first open connection's `printer`/`connectedAt` and a live `pendingJobs` count (orders still `APPROVED`). There is currently **no link** between the vendor's `User.printerName` profile field and the printer name the agent announces at connect time — they are two independent strings. `printerName` is informational only (shown to students); the actual print destination is whatever the connected agent process reports.

## Security notes

- Tokens are custom HMAC-SHA256 (not a JWT library), 7-day expiry; see `token.service.ts`. Logout revokes by JTI via the `RevokedToken` table, swept hourly for expired rows.
- `JWT_SECRET`/`AGENT_TOKEN` have dev-only fallback defaults; the server refuses to start with them in `NODE_ENV=production`.
- Registration allows exactly one `VENDOR` account (the rest of the API — `/vendor/profile`, order visibility — assumes a single vendor); a second vendor signup is rejected with 409.

## Current status

- NestJS app with all modules above implemented against Prisma + PostgreSQL.
- `scripts/smoke-test.sh` (repo root) exercises every endpoint end to end with curl.
