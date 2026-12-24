# PrintQ – Prototype Context

The prototype is a self-contained, front-end-only demo of the PrintQ journey. It lives in `apps/prototype` and uses **Vite + React + TypeScript + Tailwind CSS**. No backend is required.

## Run

```
npm run dev:prototype   # http://localhost:5173
```

## Purpose

Demonstrate the complete flow with sample data:

1. **Student** picks a sample document or uploads one (PDF/DOCX/PPTX), chooses settings (colour / B&W, single / double-sided, copies), sees live price, pays with a mock payment flow, and tracks order status.
2. **Vendor** sees paid orders, previews documents, approves or rejects, and advances approved jobs through simulated print-agent states (printing → completed).

## Sample data (seeded on first load)

- Students: **Ali Raza** (ali.raza@campus.edu.pk), **Sana Khan** (sana.khan@campus.edu.pk)
- Vendor: **PrintHub Campus** (vendor@printhub.pk)
- Sample documents:
  - Data Structures Notes – PDF, 12 pages
  - Operating Systems Assignment – DOCX, 6 pages
  - AI Project Proposal – PPTX, 10 pages
  - Final Exam Past Paper – PDF, 8 pages
- Orders in each state: `paid` (awaiting approval), `approved`, `printing`, `completed`, `rejected` — across both students, with status histories.

## Persistence

- State is stored in `localStorage` under `printq-prototype-v2` (includes session, accounts, preferences).
- Use the **Reset demo data** button in the header (or Settings) to restore the seeds and sign out.
- Uploaded files exist as in-memory object URLs for the session; after reload, previews fall back to a mock document page.

## Pricing rules (PKR per page, before copies multiplier)

| Mode | Single-sided | Double-sided |
|---|---|---|
| Black & White | 5 | 4 |
| Colour | 15 | 12 |

`total = ratePerPage × pages × copies`

These rates are mirrored in the backend and must stay in sync. See `apps/prototype/src/lib/pricing.ts`.

## Order state machine

```
paid (Awaiting approval)
  ├─ vendor rejects ──► rejected
  └─ vendor approves ─► approved (queued for printer)
                          └─ agent starts ─► printing
                                               └─ agent finishes ─► completed
```

- A new order is created with status `paid` (mock payment always succeeds).
- Vendor actions: Approve (→ `approved`), Reject (→ `rejected`, with reason).
- Simulated Print Agent actions (in vendor order detail): Start printing (→ `printing`), Mark completed (→ `completed`), or Report failure (→ `rejected`-style error note; prototype keeps states simple).
- Every transition appends to `statusHistory`.

## Screens (hash-free routes, react-router)

Public pages (top header/footer layout):

| Route | View |
|---|---|
| `/` | Marketing home page – hero, demo snapshot, features, how it works, pricing, CTA |
| `/login` | Role-based mock login – student/vendor tabs, validation, demo account quick-fill |
| `/signup` | Role-based registration – student account or print shop vendor account |

Authenticated pages (sidebar layout via `AppShell`; guarded by `RequireRole`):

| Route | View |
|---|---|
| `/student` | Student dashboard – greeting, stats, recent orders |
| `/student/new` | New order wizard – upload/sample picker → settings → review & mock pay |
| `/student/orders` | Student order history – search + status filters |
| `/student/orders/:id` | Student order detail + timeline |
| `/student/profile` | Student profile – edit name, student ID, department, phone |
| `/student/settings` | Student settings – notifications, default print preferences, account |
| `/vendor` | Vendor dashboard – stats, filters, incoming paid orders |
| `/vendor/orders` | Vendor order history – all orders, search + status filters |
| `/vendor/orders/:id` | Vendor review – document preview, approve/reject, simulate print agent |
| `/vendor/profile` | Vendor profile – edit shop name, contact, phone, connected printer |
| `/vendor/settings` | Vendor settings – notifications, printer name, account |

## Optional accounts & role areas

- **No sign-in gate.** Every prototype route is directly browsable — `/student/*` and `/vendor/*` open immediately in demo mode using the seeded active accounts (Ali Raza by default, PrintHub Campus for vendor).
- The area is chosen by URL: `/student/*` renders the student portal sidebar, `/vendor/*` renders the vendor console sidebar.
- **Login / signup are optional**: signing in switches the active demo student or vendor account (reflected in the header and sidebar); signed-out users can still place orders, review orders, edit profile and settings for the active demo account.
- Sidebar footer shows **Log out** when a session exists, otherwise a "Log in to switch account" link. Logging out returns to the home page without locking any route.
- Profile edits and preferences apply to the active demo account even without signing in.

## Mock authentication

- Login/signup are front-end only and store no passwords.
- **Login** – student: email must match a student account; vendor: email must match a vendor account. Any password of 4+ characters is accepted for the demo.
- **Signup** – student creates a new student; vendor creates a new print shop account (contact person, shop name, email, optional phone). Duplicate emails are rejected per role. Signing up makes that account active and opens its dashboard.
- **Vendor accounts** live in `state.vendors` (seeded with **PrintHub Campus**, vendor@printhub.pk). Vendor signup appends to this list.
- **Log out** clears the session but does not restrict access to any page. "Reset demo data" removes registered accounts, restores the seeds and signs out.
- Visual theme and shadcn setup: see `docs/STYLES.md` (Midnight Bloom).

## Layout notes

- Public header shows Student/Vendor links and **Log in / Sign up** when signed out; when signed in it shows your dashboard link, avatar, name and **Log out**.
- Authenticated pages use the `AppShell` sidebar (dark slate) with role badge, profile summary, nav links and logout; content sits in a `md:pl-64` main column.
- Home page sections use `#features`, `#how-it-works` and `#pricing` anchor links.
- Status pills share colour language: amber = paid/awaiting, blue = approved, indigo = printing, green = completed, red = rejected.
- All UI is responsive (single column on mobile; drawer navigation).
