# Backend deployment

The backend is configured for automatic deployment on Render.com from the repository root.

## Render setup

1. In Render, create a **Blueprint** and select this GitHub repository.
2. Render will use `render.yaml` to create the `printq-api` web service.
3. Set these dashboard environment variables:
   - `DATABASE_URL`: PostgreSQL connection string.
   - `JWT_SECRET`: a strong random secret.
   - `AGENT_TOKEN`: the shared secret used by the desktop Print Agent.
   - `PUBLIC_API_URL`: the deployed HTTPS API URL, for example `https://printq-api.onrender.com`.
   - `CORS_ORIGIN`: optional comma-separated extra origins.
4. Use the free PostgreSQL or an existing PostgreSQL database. The deploy release command runs `npx prisma migrate deploy` before startup.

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

## Print Agent connection

After deployment, configure the desktop agent with:

- `PRINTQ_API_HTTP=https://<your-render-service>`
- `PRINTQ_API_WS=wss://<your-render-service>/agent`
- `PRINTQ_AGENT_TOKEN=<the same AGENT_TOKEN value configured in Render>`
