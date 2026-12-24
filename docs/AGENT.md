# PrintQ – Desktop Print Agent Context (`apps/agent`)

## Stack

- Python desktop application (tkinter + standard library, no paid dependencies).
- Own isolated virtual environment: `apps/agent/.venv` (gitignored).
- Dependencies in `apps/agent/requirements.txt` (kept minimal: WebSocket client, requests).

## Persistence

- Local state file (e.g. `apps/agent/state/printed_jobs.json`) to remember printed job ids and prevent accidental duplicates.

## Setup & run (from repo root)

```
npm run setup:agent   # creates .venv and installs requirements.txt
npm run dev:agent     # launches the desktop agent
```

## Purpose

Runs on the vendor's computer:

1. Detect installed printers and let the vendor pick one.
2. Connect securely to the PrintQ backend (WebSocket) and register as an agent.
3. Receive approved print jobs.
4. Download the document (PDF for the initial scope).
5. Send it to the OS print system for the selected printer.
6. Show print-job status and errors.
7. Prevent duplicate printing of the same job.

## Planned structure

```
apps/agent/
├── main.py            # entry point, starts the UI + connection manager
├── agent/
│   ├── __init__.py
│   ├── printers.py    # cross-platform printer discovery + print command
│   ├── client.py      # WebSocket client, job queue, retries
│   ├── models.py      # Job dataclass, status enum
│   └── state.py       # persisted job history / dedupe guard
├── requirements.txt
└── README.md
```

## Environment variables (defaults)

| Variable | Default | Meaning |
|---|---|---|
| `PRINTQ_API_WS` | `ws://127.0.0.1:4000/agent` | Backend WebSocket endpoint |
| `PRINTQ_API_HTTP` | `http://127.0.0.1:4000` | Backend HTTP endpoint (document download) |
| `PRINTQ_AGENT_TOKEN` | `dev-agent-token` | Shared token for demo auth |
| `PRINTQ_PRINTER` | (selected in UI) | Default printer name |

## Print system integration

- **Windows**: query printers via PowerShell (`Get-Printer`), print PDFs via the default PDF handler / `SumatraPrintIfPresent`-style shell print, or OS print spooler command.
- **Linux/macOS**: `lp`/`lpr` (CUPS). Kept behind a small platform abstraction in `printers.py`.
- Printing is not yet executed in the scaffold; the current code detects printers and simulates a connection.

## Protocol draft (WebSocket JSON)

- Agent → server: `{ type: "register", token, printer }`
- Server → agent: `{ type: "print_job", jobId, orderId, fileName, downloadUrl, options }`
- Agent → server: `{ type: "job_started" | "job_completed" | "job_failed", jobId, message? }`
- Dedupe: agent ignores a `print_job` whose `jobId` already exists in local state as completed/started.

## Current status

- Initialized scaffold: printer detection, state persistence, WebSocket client skeleton, tkinter UI shell.
