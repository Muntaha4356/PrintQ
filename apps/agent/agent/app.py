import sys

from .config import AgentConfig
from .printers import list_printers


def main() -> None:
    config = AgentConfig.from_env()

    if "--check" in sys.argv:
        printers = list_printers()
        print(f"Backend:  {config.ws_url}")
        print(f"Printers: {', '.join(printers) if printers else '(none detected)'}")
        return

    try:
        import tkinter as tk
    except ImportError:
        print(
            "tkinter is not available in this Python installation. "
            "Run with --check to test printer detection without the UI."
        )
        return

    from .ui import AgentApp

    root = tk.Tk()
    AgentApp(root)
    root.mainloop()
