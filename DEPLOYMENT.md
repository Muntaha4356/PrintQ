# Backend deployment

The backend is configured for automatic deployment on Render.com from the repository root.

## Render setup

1. **Provision Postgres first** (pick one):
   - Render Postgres: Dashboard → **New +** → **PostgreSQL** → pick the free plan → create. Copy the **Internal Database URL** (same region as the web service) or **External Database URL** (different provider/region).
   - Neon or Supabase: create a project, copy its connection string, and make sure it includes `?sslmode=require` (Render's own Postgres does not need this, external providers usually do).
2. In Render, create a **Blueprint** and select this GitHub repository. Render reads `render.yaml` and creates the `printq-api` web service.
   - `render.yaml` already sets `generateValue: true` for `JWT_SECRET` and `AGENT_TOKEN`, so Render generates strong random values for those automatically — you don't need to type them in.
3. On the new service's **Environment** tab, set the variables `render.yaml` marks `sync: false` (Render will prompt for these during blueprint creation too):
   - `DATABASE_URL`: the connection string from step 1.
   - `PUBLIC_API_URL`: the deployed HTTPS API URL, for example `https://printq-api.onrender.com` (used to log the Print Agent's `wss://` URL on boot).
   - `CORS_ORIGIN`: comma-separated extra allowed origins beyond the ones hard-coded in `main.ts` (the Netlify frontend origin and localhost). Only needed if the frontend moves to a different domain.
4. Deploy. The release command (`npm run release` → `prisma migrate deploy`) runs `prisma/migrations/20261225000000_init` then `20261226000000_backend_features` against `DATABASE_URL` before the service starts — if this step fails, the deploy log will show which migration and SQL error, check that first.
5. **If `JWT_SECRET`/`AGENT_TOKEN` are ever set manually** (e.g. you want a fixed `AGENT_TOKEN` to put in the Print Agent's config instead of Render's generated one), `apps/api/src/main.ts` will refuse to boot if either is left at its hard-coded dev-only value — this is intentional, it means the service would otherwise be using forgeable secrets.

For each GitHub push to `main`, Render performs the build and deployment automatically after the blueprint is created and Auto Deploy is enabled.

## Build and start commands

- Build: `npm install --include=dev && npm run build`
- Start: `npm run start`
- Migration release: `npx prisma migrate deploy`

## Verify

Open `https://<your-render-service>/health`. It should return:

```json
{"status":"ok","service":"printq-api","time":"..."}
```

The CORS configuration explicitly allows `https://zingy-marigold-fc3a0d.netlify.app` and local frontend origins.

For a full authenticated flow (not just `/health`), run `scripts/smoke-test.sh` from the repo root against the deployed URL:

```
BASE_URL=https://<your-render-service> AGENT_TOKEN=<the AGENT_TOKEN Render generated> ./scripts/smoke-test.sh
```

## Print Agent connection

After deployment, configure the desktop agent with:

- `PRINTQ_API_HTTP=https://<your-render-service>`
- `PRINTQ_API_WS=wss://<your-render-service>/agent`
- `PRINTQ_AGENT_TOKEN=<the same AGENT_TOKEN value configured in Render>`
