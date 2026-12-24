# PrintQ – Actual Frontend Context (`apps/app`)

## Stack

- **Next.js 16 (App Router) + React 19 + TypeScript + Tailwind CSS v4**.
- shadcn-style UI primitives (`src/components/ui`) with the **Golden Fairy** theme
  (tokens + rules in `docs/STYLES.md`; reference visual `docs/assets/Golden Fairy Student Dashboard.png`,
  instructions in `styles_instruction.md`, sticker pack copied to `apps/app/public/stickers`).

## Run

```
npm run dev:app   # http://localhost:3000
```

## Status: prototype converted to Next.js ✅

The prototype's full journey now lives in `apps/app` with the Caffeine look:

- Student portal: dashboard, new print order wizard (upload/sample → settings → review & mock pay),
  order history (search + status filters), order detail + timeline, profile, settings.
- Vendor console: dashboard with stats & status filters, order history, order review with document
  preview, approve/reject with reason, simulated Print Agent transitions (print/complete/error),
  profile, settings.
- Marketing home page (hero, demo snapshot, features, how it works, pricing, CTA) and optional
  login/signup for students **and** vendors.
- No forced sign-in gate: all routes work in demo mode using the seeded active accounts; login/signup
  simply switch the active demo account (same behaviour as the prototype).

## Routes (App Router)

Public (`src/app/(site)` — top header/footer layout via `SiteHeader`):

| Route | Screen |
|---|---|
| `/` | Marketing home page |
| `/login` | Mock login (student/vendor tabs, demo quick-fill, supports `?role=vendor`) |
| `/signup` | Role-based registration (student account or print shop vendor) |

Portal (`src/app/(portal)` — `AppShell` sidebar layout, role chosen by URL prefix):

| Route | Screen |
|---|---|
| `/student` | Student dashboard |
| `/student/new` | New print order wizard |
| `/student/orders` | Student order history |
| `/student/orders/[orderId]` | Order detail + timeline |
| `/student/profile` | Student profile |
| `/student/settings` | Notifications, print defaults, account |
| `/vendor` | Vendor dashboard |
| `/vendor/orders` | Vendor order history (all orders) |
| `/vendor/orders/[orderId]` | Vendor review — preview, approve/reject, simulate printing |
| `/vendor/profile` | Vendor profile |
| `/vendor/settings` | Notifications, printer name, account |

## Data & state (frontend-only for now)

- `src/lib/store.tsx` — client `StoreProvider` (React context) holding seeded students, vendors,
  orders, session and preferences. Persisted in `localStorage` (`printq-app-v1`), hydrated **after**
  mount so SSR/hydration stay consistent; `AppShell` waits for `hydrated` before rendering portal
  pages (prevents server/client mismatch with relative timestamps and saved state).
- `src/lib/types.ts`, `pricing.ts`, `format.ts`, `seed.ts` — shared domain logic copied from the
  prototype (pricing must stay in sync with backend).
- `AppShell` waits for hydration and renders a small spinner meanwhile.
- Uploaded files use in-memory object URLs for PDF preview (session-only); other previews fall back
  to the mock document page.
- Reset demo data (header or Settings) restores seeds and clears the session.
- `src/components/order-history-view.tsx`, `profile-view.tsx`, `settings-view.tsx` — role-parameterised
  client views reused by both student and vendor routes.
- Mock payment always succeeds; order created as `paid`.

## Theme / UI

- Golden Fairy tokens: `apps/app/src/app/globals.css`; shadcn config: `apps/app/components.json`;
  primitives: `apps/app/src/components/ui/{button,card,input,textarea}.tsx`; `cn()` in `src/lib/utils.ts`.
- Warm peach/cream surfaces, deep brown primary, golden accents; cream sidebar with brown active pill;
  sticker scene (`components/golden-decor.tsx` + `/public/stickers/*`), serif display headings,
  wooden desk strip along the bottom of the portal.
- See `docs/STYLES.md` for tokens, sticker usage, dark mode and how to add more shadcn components.

## Future backend integration

- `NEXT_PUBLIC_API_URL` (default `http://localhost:4000`) is the API base; see `.env.example`.
- Replace store actions with API calls when NestJS endpoints are ready:
  - auth → `POST /auth/register`, `POST /auth/login`
  - upload → `POST /documents` (multipart; local disk now, R2 later)
  - pricing → `POST /pricing/quote` (keep local mirror until then)
  - orders → `POST /orders`, `GET /orders`, `PATCH /orders/:id/approve|reject|status`
  - vendor review preview → `GET /documents/:id/preview|file`
- Vendor "simulate Print Agent" buttons will be replaced by live WebSocket events from the desktop
  Print Agent once the agent + backend gateway are wired.
