from dataclasses import dataclass, field
from typing import Any


@dataclass
class PrintJob:
    job_id: str
    order_id: str
    file_name: str
    download_url: str
    options: dict[str, Any] = field(default_factory=dict)

    @classmethod
    def from_message(cls, message: dict[str, Any]) -> "PrintJob":
        return cls(
            job_id=str(message.get("jobId", "")),
            order_id=str(message.get("orderId", "")),
            file_name=str(message.get("fileName", "document.pdf")),
            download_url=str(message.get("downloadUrl", "")),
            options=dict(message.get("options") or {}),
        )
