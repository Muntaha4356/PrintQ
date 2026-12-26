import json
import queue
import threading
from pathlib import Path
from typing import Any

import requests
import websocket  # provided by websocket-client

from .config import AgentConfig
from .models import PrintJob
from .printers import PrintOptions, print_file
from .state import StateStore

Event = dict[str, str]


class AgentClient:
    """WebSocket client that receives approved print jobs and runs them."""

    def __init__(
        self,
        config: AgentConfig,
        printer_name: str,
        state: StateStore,
        events: queue.Queue[Event],
    ) -> None:
        self.config = config
        self.printer_name = printer_name
        self.state = state
        self.events = events
        self._stop = threading.Event()
        self._thread: threading.Thread | None = None
        self._ws: websocket.WebSocketApp | None = None

    @property
    def is_running(self) -> bool:
        return bool(self._thread and self._thread.is_alive())

    def start(self) -> None:
        if self.is_running:
            return
        self._stop.clear()
        self._thread = threading.Thread(target=self._run, name="agent-ws", daemon=True)
        self._thread.start()

    def stop(self) -> None:
        self._stop.set()
        if self._ws is not None:
            try:
                self._ws.close()
            except Exception:
                pass

    def _emit(self, kind: str, message: str) -> None:
        self.events.put({"kind": kind, "message": message})

    def _run(self) -> None:
        while not self._stop.is_set():
            self._ws = websocket.WebSocketApp(
                self.config.ws_url,
                on_open=self._on_open,
                on_message=self._on_message,
                on_error=self._on_error,
                on_close=self._on_close,
            )
            try:
                self._ws.run_forever(ping_interval=20, ping_timeout=10)
            except Exception as exc:
                self._emit("error", f"Connection error: {exc}")
            if self._stop.is_set():
                break
            self._emit("status", "Disconnected – retrying in 3s…")
            self._stop.wait(3)

    def _on_open(self, ws: websocket.WebSocketApp) -> None:
        payload = {
            "type": "register",
            "token": self.config.token,
            "printer": self.printer_name,
        }
        ws.send(json.dumps(payload))
        self._emit("status", f"Connected to {self.config.ws_url}")

    def _on_close(self, ws: websocket.WebSocketApp, code: Any, reason: Any) -> None:
        self._emit("status", f"Disconnected ({code})")

    def _on_error(self, ws: websocket.WebSocketApp, error: Any) -> None:
        self._emit("error", f"WebSocket error: {error}")

    def _on_message(self, ws: websocket.WebSocketApp, raw: str) -> None:
        try:
            message = json.loads(raw)
        except json.JSONDecodeError:
            self._emit("error", "Ignored invalid message from backend")
            return

        if message.get("type") != "print_job":
            return

        job = PrintJob.from_message(message)
        if not job.job_id:
            self._emit("error", "Ignored print job without a jobId")
            return

        # Only a *completed* job is skipped. A job the backend resends after a
        # reconnect (status still APPROVED/PRINTING there) may have a local
        # "started" record from a previous run that never finished — e.g. this
        # process crashed or lost its connection mid-print — so it must be
        # retried, not treated as a duplicate.
        if self.state.has_completed(job.job_id):
            self._emit("info", f"Duplicate job {job.job_id} ignored – already completed")
            return

        threading.Thread(
            target=self._process_job, args=(ws, job), name=f"job-{job.job_id}", daemon=True
        ).start()

    def _send(self, ws: websocket.WebSocketApp, payload: dict[str, Any]) -> None:
        try:
            ws.send(json.dumps(payload))
        except Exception as exc:
            self._emit("error", f"Could not report status to backend: {exc}")

    def _process_job(self, ws: websocket.WebSocketApp, job: PrintJob) -> None:
        self._emit("job", f"Received job {job.job_id} – {job.file_name}")
        self._send(ws, {"type": "job_started", "jobId": job.job_id})
        self.state.mark_started(job.job_id)

        try:
            url = job.download_url
            if url.startswith("/"):
                url = self.config.http_url.rstrip("/") + url

            response = requests.get(url, timeout=60)
            response.raise_for_status()

            target = self._download_path(job)
            target.write_bytes(response.content)

            options = PrintOptions.from_dict(job.options)
            ok, detail = print_file(target, self.printer_name, options)
            if ok:
                self.state.mark_completed(job.job_id)
                self._send(
                    ws, {"type": "job_completed", "jobId": job.job_id, "message": detail}
                )
                self._emit("success", f"Job {job.job_id} printed on {self.printer_name}")
            else:
                self.state.mark_failed(job.job_id, detail)
                self._send(
                    ws, {"type": "job_failed", "jobId": job.job_id, "message": detail}
                )
                self._emit("error", f"Job {job.job_id} failed: {detail}")
        except Exception as exc:
            message = str(exc)
            self.state.mark_failed(job.job_id, message)
            self._send(ws, {"type": "job_failed", "jobId": job.job_id, "message": message})
            self._emit("error", f"Job {job.job_id} failed: {message}")

    def _download_path(self, job: PrintJob) -> Path:
        safe_name = Path(job.file_name).name or "document.pdf"
        folder = self.state.path.parent / "downloads"
        folder.mkdir(parents=True, exist_ok=True)
        return folder / f"{job.job_id}_{safe_name}"
