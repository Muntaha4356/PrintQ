# PrintQ – Desktop Print Agent Context (`apps/agent`)

## Stack

- Python desktop application (tkinter + standard library, plus `requests` and `websocket-client`).
- Own isolated virtual environment: `apps/agent/.venv` (gitignored).
- Dependencies in `apps/agent/requirements.txt`.

## Persistence

- Local state file (`StateStore`, path passed in at construction — see `apps/agent/agent/state.py`) remembers each job's `started`/`completed`/`failed` status so the same job is never printed twice **after it has actually completed**. A job left `started` by a previous run (crash, lost connection mid-print) is retried, not skipped — see Reconnect/retry behavior below.

## Setup & run (from repo root)

```
npm run setup:agent   # creates .venv and installs requirements.txt
npm run dev:agent     # launches the desktop agent
```

## Purpose

Runs on the vendor's computer:

1. Detect installed printers and let the vendor pick one.
2. Connect to the PrintQ backend over WebSocket and register as an agent.
3. Receive approved print jobs.
4. Download the document.
5. Send it to the OS print system for the selected printer, with color/duplex/copies applied where the print pipeline supports it.
6. Show print-job status and errors.
7. Prevent duplicate printing of a job that has already completed.

## Structure

```
apps/agent/
├── main.py            # entry point, starts the UI
├── agent/
│   ├── __init__.py
│   ├── app.py          # app wiring (UI + client + state)
│   ├── printers.py     # cross-platform printer discovery + print command
│   ├── client.py       # WebSocket client, job handling
│   ├── config.py       # env-var configuration
│   ├── models.py       # PrintJob dataclass
│   ├── state.py        # persisted job history / dedupe guard
│   └── ui.py            # tkinter UI
├── requirements.txt
```

## Environment variables (defaults)

| Variable | Default | Meaning |
|---|---|---|
| `PRINTQ_API_WS` | `ws://127.0.0.1:4000/agent` | Backend WebSocket endpoint |
| `PRINTQ_API_HTTP` | `http://127.0.0.1:4000` | Backend HTTP endpoint (document download) |
| `PRINTQ_AGENT_TOKEN` | `dev-agent-token` | Shared token for demo auth — must match the backend's `AGENT_TOKEN` |
| `PRINTQ_PRINTER` | (selected in UI) | Default printer name |

## Print system integration (implemented)

- **Windows**: printer list via PowerShell `Get-Printer`. Printing prefers **SumatraPDF** (`-print-to <printer> -print-settings "<copies>x,simplex|duplex,color|monochrome" -silent`), which honors color/duplex/copies. If SumatraPDF isn't installed, it falls back to `Start-Process -Verb PrintTo`, which prints to the right printer but **cannot** apply color/duplex/copies (the result message says so explicitly) — install SumatraPDF on the vendor's machine for full option support.
- **Linux/macOS**: `lp -d <printer> -n <copies> -o sides=one-sided|two-sided-long-edge -o ColorModel=Gray|RGB <file>` (CUPS).
- `printers.PrintOptions` mirrors the backend's `options` object (`color`, `sides`, `copies`) and is built from the `print_job` message in `client.py`.
- **DOCX/PPTX**: sent to the OS print system as-is; there is no DOCX/PPTX→PDF conversion step on either the backend or the agent today. Only PDF has a verified print path.

## Protocol (implemented, WebSocket JSON over `/agent`)

- Agent → server: `{ type: "register", token, printer }`
- Server → agent: `{ type: "registered", printer, message }` or `{ type: "register_failed", message }` (bad token — socket is then closed)
- Server → agent: `{ type: "print_job", jobId, orderId, fileName, downloadUrl, options: {color, sides, copies, pages} }`
- Agent → server: `{ type: "job_started", jobId }` → `{ type: "job_completed", jobId, message? }` or `{ type: "job_failed", jobId, message }`
- Agent → server / server → agent: `{ type: "ping" }` / `{ type: "pong" }`

## Reconnect / retry behavior

- The backend's dispatch-dedup is scoped **per WebSocket connection**, not global. On every `register`, the backend queries orders still `APPROVED` (never got a `job_started`) or `PRINTING` (got `job_started` but never `job_completed`/`job_failed` — the previous connection died mid-print) and resends both as fresh `print_job` messages.
- The agent's local `StateStore` only blocks a job whose status is `completed`. A job it had previously marked `started` (but never `completed`) is reprocessed when resent — it does **not** silently vanish as "already handled."
- Net effect: **approve → kill the agent before it acks `job_started` → reconnect → the job is resent exactly once per new connection, with no duplicate print**, and a job interrupted mid-print is retried on the next successful registration rather than getting stuck.
- There is no limit on how many times a `PRINTING` job can be retried on repeated reconnects; if a print genuinely fails, the agent should report `job_failed` so the backend marks the order `REJECTED` instead of leaving it retrying forever.

## Known gap: printer name vs vendor profile

`User.printerName` (set in the vendor's profile in the frontend) and the printer name the agent announces at connect time (`PRINTQ_PRINTER` / picked in the agent's UI) are **independent strings** — nothing in the backend ties them together. `GET /api/agent/status` always reports whichever printer the connected agent announced, regardless of what the vendor typed into their profile. Today this is fine for the single-agent, single-printer demo scope; it would need real wiring (the backend telling the agent which printer to use, or the frontend reading the agent-reported name instead of the profile field) before supporting a vendor with multiple printers or agents.

## Current status

- Printer detection, state persistence, WebSocket client, tkinter UI, and job execution (including color/duplex/copies on Windows+SumatraPDF and Linux/CUPS) are implemented and connected to the real backend protocol above.
