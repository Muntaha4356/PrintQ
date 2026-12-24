# PrintQ – Styles & UI System

Per `styles_instruction.md`, the frontend UI follows the **Golden Fairy** reference:
`docs/assets/Golden Fairy Student Dashboard.png`, built with the sticker pack
`docs/assets/PrintQ_Golden_Stickers` (copied to `apps/app/public/stickers`).

| Surface | Theme | Source |
|---|---|---|
| Frontend (`apps/app`) | **Golden Fairy** – warm peach/cream, deep brown primary, golden accents | Reference image + stickers; tokens derived from the shadcn/tweakcn **Caffeine** palette and tuned to the reference |
| Prototype (`apps/prototype`) | **Midnight Bloom** (kept as-is) | shadcn/tweakcn registry: `https://tweakcn.com/r/themes/midnight-bloom.json` |

Everything is free and open-source. New frontend work uses the **Golden Fairy** tokens.

## Frontend theme: Golden Fairy (`apps/app`)

Look & feel (mirrors the reference dashboard):

- Soft peach/cream gradient background with golden radial glows and scattered sparkles.
- Cream-white cards with warm golden borders, rounded-2xl corners and soft gold-tinted shadows
  (`shadow-card`, `shadow-gold`).
- Deep brown primary (active sidebar pill, primary buttons with subtle gradient, logo tile, avatar).
- Cream sidebar with a gold-trimmed "STUDENT PORTAL" / "VENDOR CONSOLE" badge, brown active nav item
  and profile card — **no stickers in the sidebar** (per `styles_instruction.md`).
- Serif display headings (`font-serif font-bold`) — e.g. the "Hi, Ali" greeting with a golden flourish
  and star (`GoldenFlourish` in the student dashboard).
- Sticker scene in the main portal area **after the sidebar** (`components/golden-decor.tsx`):
  - `printer.png` at the top-left corner on every portal page.
  - Student dashboard: `bunny-laptop.png` in the bottom-left background corner, fairy + pixie dust +
    vines top-right, paper stack bottom-right.
  - Different sticker combinations per route (map below), plus twinkling stars that fade/brighten
    (`.star-twinkle` keyframes in `globals.css`) and a wooden desk strip along the bottom.
- Every card uses stickers: `<Card sticker="/stickers/xxx.png" stickerClassName="..." />` renders a
  decorative sticker inside the card (children are lifted above it via `z-10`), and clickable order
  rows include their own corner sticker.
- Dark mode uses a warm dark-brown palette (amber primary).

### Tokens

All tokens live in `apps/app/src/app/globals.css`:

- `:root` – light Golden Fairy tokens: `--background`, `--foreground`, `--card`, `--primary` (deep brown),
  `--secondary` (golden sand), `--accent` (gold), `--border`, `--ring`, `--sidebar*`, plus
  `--gold`, `--gold-deep`, `--glow-1/2`, `--bg-top/bottom`, `--wood-1/2`.
- `.dark` – warm dark palette (amber primary on dark brown).
- `@theme inline` – maps tokens into Tailwind colours, fonts, radii, and shadows. Custom utilities:
  - `shadow-card` – warm soft card elevation.
  - `shadow-gold` – golden glow used on primary buttons, active nav pills, logo tile, avatars.
  - `text-gold`, `bg-gold`, `bg-gold-deep` etc. via `--color-gold*`.
- `body` paints the layered peach/gold glow background.

### Sticker pack

- Source: `docs/assets/PrintQ_Golden_Stickers/` (20 PNGs: `fairy`, `fairy-wings`, `pixie-dust`,
  `pixie-dust-bottle`, `botanical-sprig`, `lantern`, `books`, `paper-stack`, `paper-plane`,
  `flying-documents`, `open-book`, `checklist`, `laptop`, `bunny-laptop`, `coffee`, `hourglass`,
  `magic-wand`, `flower-lamp`, `envelope`, `printer`).
- Copied to `apps/app/public/stickers/` and referenced as `/stickers/<name>.png`.
- Usage rules:
  - Decorative images use `alt=""`, `aria-hidden="true"`, `draggable={false}` and are wrapped in
    `pointer-events-none select-none` containers so they never block interaction.
  - Portal backgrounds/scenes live in `components/golden-decor.tsx` (inside `AppShell`'s `main`) and
    are route-aware via `usePathname`. The sidebar has no stickers.
  - Landing hero and `AuthShell` include `fairy` / `botanical-sprig` / `pixie-dust` / `lantern` /
    `coffee` / `paper-plane` accents; auth and landing cards use stickers too.
  - Every `<Card>` accepts `sticker` + `stickerClassName`; use it for all new cards. Order row links
    include a corner sticker directly.
  - To add a sticker: drop the PNG in `apps/app/public/stickers/` and add an absolutely positioned
    `<img src="/stickers/name.png" ... />` (or pass it to `<Card sticker="…" />`).

### Page-specific background sticker map

| Route | Top-right | Bottom-left | Bottom-right |
|---|---|---|---|
| `/student` | botanical sprig, fairy, pixie dust | bunny-laptop | paper stack + sprig + dust |
| `/student/new` | paper plane, pixie dust | checklist | open book + sprig |
| `/student/orders` | hourglass, pixie dust | books | envelope + sprig |
| `/student/orders/[id]` | flower lamp, pixie dust | paper stack | envelope + sprig |
| `/vendor` | flying documents, pixie dust | laptop | checklist + sprig |
| `/vendor/orders` | hourglass, pixie dust | open book | envelope + sprig |
| `/vendor/orders/[id]` | magic wand, fairy wings | coffee | flying documents + sprig |
| Profile (`/student/profile`, `/vendor/profile`) | fairy wings, pixie dust bottle | laptop | books + sprig |
| Settings (`/student/settings`, `/vendor/settings`) | magic wand, pixie dust | lantern | coffee + sprig |

Every portal page also shows `printer.png` at the top-left after the sidebar. All 20 stickers from
`PrintQ_Golden_Stickers` are referenced across backgrounds, cards and the public site.

### Card sticker examples

- Student dashboard stats: `flying-documents`, `checklist`, `envelope`; order rows cycle
  `paper-plane` / `open-book` / `magic-wand`.
- Vendor dashboard stats: `checklist`, `paper-plane`, `printer`, `fairy-wings`; order rows cycle
  `flying-documents` / `envelope` / `coffee`.
- New order: `checklist` (steps), `paper-plane` (wizard), `envelope` (live price).
- Order detail: `open-book` (document), `magic-wand` (payment), `hourglass` (timeline); vendor
  review: `open-book`, `fairy-wings`, `hourglass`.
- Profile: `fairy` (identity), stats `checklist` / `coffee` / `envelope`, form `laptop` or `printer`.
- Settings: `pixie-dust`, `printer`, `pixie-dust-bottle`.
- Landing: feature/step/snapshot/pricing cards each carry a rotating sticker from the set.

### shadcn setup

| File | Purpose |
|---|---|
| `apps/app/components.json` | shadcn CLI config (`rsc: true`, `src/app/globals.css`, `@/` aliases, `new-york` style) |
| `apps/app/src/lib/utils.ts` | `cn()` helper (`clsx` + `tailwind-merge`) |
| `apps/app/src/components/ui/{button,card,input,textarea}.tsx` | shadcn-style primitives wired to the theme |
| `apps/app/tsconfig.json` | `@/*` path alias |

Add more components from `apps/app`:

```
npx shadcn@latest add badge dialog dropdown-menu sheet table select switch
```

or ask the assistant to add them — they land in `src/components/ui/` and pick up the tokens automatically.

> Shell note: this environment sets `NODE_ENV=production`, which makes npm skip devDependencies.
> Install with `NODE_ENV=development` (or `npm install --include=dev`).

### Usage rules

- Use semantic token utilities for chrome: `bg-background`, `text-foreground`, `bg-card`,
  `text-card-foreground`, `bg-primary text-primary-foreground`, `bg-secondary`, `text-muted-foreground`,
  `border-border`, `bg-input`, `ring-ring`, `bg-sidebar*`.
- Cards: `<Card>` (already `rounded-2xl border border-border bg-card shadow-card`).
- Primary buttons: `<Button>` / `buttonVariants()` — deep brown gradient + `shadow-gold`.
- Icon tiles: `rounded-xl bg-gradient-to-br from-secondary to-accent/70 text-primary` with a soft ring.
- Headings: `font-serif font-bold tracking-tight` for page titles / greetings.
- Badges (`StatusPill` / `FormatBadge`) keep the reference's pastel palette classes
  (amber, sky/violet, pink/rose, blue, emerald) for status and file type.
- Dark mode: add `class="dark"` to `<html>` (or toggle `document.documentElement.classList`).

### Changing themes later

Replace the `:root` / `.dark` / `@theme inline` blocks in `globals.css` with the desired palette
(e.g. fetch a tweakcn theme: `https://tweakcn.com/r/themes/<name>.json`), then update this document
and adjust the decorative composition if the reference changes.

## Prototype theme: Midnight Bloom (`apps/prototype`)

The prototype keeps its earlier **Midnight Bloom** setup:

- Tokens in `apps/prototype/src/index.css` (`:root`, `.dark`, `@theme inline`), Montserrat / Playfair
  Display / Source Code Pro font tokens (system fallbacks apply offline).
- `apps/prototype/components.json`, `@` alias in `vite.config.ts` + `tsconfig.json`, `cn()` in
  `src/lib/utils.ts`.

No paid packages or services are required for any of this.
