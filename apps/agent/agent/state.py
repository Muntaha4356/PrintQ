import json
import threading
from datetime import datetime, timezone
from pathlib import Path
from typing import Any


class StateStore:
    """Persists print job history so the same job is never printed twice."""

    def __init__(self, path: Path) -> None:
        self.path = path
        self._lock = threading.Lock()
        self._data: dict[str, Any] = {"jobs": {}}
        self._load()

    def _load(self) -> None:
        try:
            if self.path.exists():
                parsed = json.loads(self.path.read_text(encoding="utf-8"))
                if isinstance(parsed, dict) and isinstance(parsed.get("jobs"), dict):
                    self._data = parsed
        except (OSError, json.JSONDecodeError):
            self._data = {"jobs": {}}

    def _save(self) -> None:
        self.path.parent.mkdir(parents=True, exist_ok=True)
        self.path.write_text(json.dumps(self._data, indent=2), encoding="utf-8")

    def _now(self) -> str:
        return datetime.now(timezone.utc).isoformat()

    def get(self, job_id: str) -> dict[str, Any] | None:
        with self._lock:
            return self._data["jobs"].get(job_id)

    def has_started(self, job_id: str) -> bool:
        record = self.get(job_id)
        return bool(record and record.get("status") in ("started", "completed"))

    def mark_started(self, job_id: str) -> None:
        with self._lock:
            job = self._data["jobs"].setdefault(job_id, {})
            job["status"] = "started"
            job["startedAt"] = self._now()
            self._save()

    def mark_completed(self, job_id: str) -> None:
        with self._lock:
            job = self._data["jobs"].setdefault(job_id, {})
            job["status"] = "completed"
            job["completedAt"] = self._now()
            self._save()

    def mark_failed(self, job_id: str, error: str) -> None:
        with self._lock:
            job = self._data["jobs"].setdefault(job_id, {})
            job["status"] = "failed"
            job["error"] = error
            job["failedAt"] = self._now()
            self._save()
