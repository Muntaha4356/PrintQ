import os
from dataclasses import dataclass


@dataclass(frozen=True)
class AgentConfig:
    ws_url: str
    http_url: str
    token: str
    default_printer: str

    @classmethod
    def from_env(cls) -> "AgentConfig":
        return cls(
            ws_url=os.getenv("PRINTQ_API_WS", "ws://127.0.0.1:4000/agent"),
            http_url=os.getenv("PRINTQ_API_HTTP", "http://127.0.0.1:4000"),
            token=os.getenv("PRINTQ_AGENT_TOKEN", "dev-agent-token"),
            default_printer=os.getenv("PRINTQ_PRINTER", ""),
        )
