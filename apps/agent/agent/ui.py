import queue
import tkinter as tk
from datetime import datetime
from pathlib import Path
from tkinter import scrolledtext, ttk

from .client import AgentClient
from .config import AgentConfig
from .printers import list_printers
from .state import StateStore


class AgentApp:
    def __init__(self, root: tk.Tk) -> None:
        self.root = root
        self.root.title("PrintQ Print Agent")
        self.root.geometry("720x560")
        self.root.minsize(640, 480)
        self.root.protocol("WM_DELETE_WINDOW", self._on_close)

        self.config = AgentConfig.from_env()
        state_dir = Path(__file__).resolve().parent.parent / "state"
        self.state = StateStore(state_dir / "printed_jobs.json")
        self.events: queue.Queue[dict[str, str]] = queue.Queue()
        self.client: AgentClient | None = None

        self._build_ui()
        self._refresh_printers()
        self.root.after(200, self._drain_events)

    def _build_ui(self) -> None:
        top = ttk.Frame(self.root, padding=16)
        top.pack(fill="x")

        ttk.Label(top, text="PrintQ Print Agent", font=("Segoe UI", 15, "bold")).grid(
            row=0, column=0, columnspan=3, sticky="w"
        )
        ttk.Label(
            top, text=f"Backend: {self.config.ws_url}", foreground="#64748b"
        ).grid(row=1, column=0, columnspan=3, sticky="w", pady=(2, 12))

        ttk.Label(top, text="Printer").grid(row=2, column=0, sticky="w")
        self.printer_var = tk.StringVar()
        self.printer_combo = ttk.Combobox(
            top, textvariable=self.printer_var, state="readonly", width=40
        )
        self.printer_combo.grid(row=2, column=1, sticky="ew", padx=(8, 8))
        ttk.Button(top, text="Refresh", command=self._refresh_printers).grid(row=2, column=2)

        self.connect_button = ttk.Button(
            top, text="Connect to backend", command=self._toggle_connection
        )
        self.connect_button.grid(row=3, column=0, columnspan=3, sticky="ew", pady=(12, 0))
        top.columnconfigure(1, weight=1)

        self.status_var = tk.StringVar(value="Disconnected")
        self.status_label = ttk.Label(
            self.root, textvariable=self.status_var, padding=(16, 8), foreground="#b45309"
        )
        self.status_label.pack(fill="x")

        log_frame = ttk.LabelFrame(self.root, text="Activity log", padding=8)
        log_frame.pack(fill="both", expand=True, padx=16, pady=(0, 12))
        self.log = scrolledtext.ScrolledText(
            log_frame, height=18, state="disabled", font=("Consolas", 9)
        )
        self.log.pack(fill="both", expand=True)

        if self.config.default_printer:
            self.printer_var.set(self.config.default_printer)

    def _refresh_printers(self) -> None:
        self._append_log("Detecting installed printers…")
        printers = list_printers()
        if not printers:
            self.printer_combo["values"] = []
            self.printer_var.set("")
            self._append_log("No printers detected. Install a printer driver, then Refresh.")
            return

        self.printer_combo["values"] = printers
        current = self.printer_var.get()
        if current in printers:
            self.printer_var.set(current)
        elif self.config.default_printer in printers:
            self.printer_var.set(self.config.default_printer)
        else:
            self.printer_var.set(printers[0])
        self._append_log(f"Found {len(printers)} printer(s): {', '.join(printers)}")

    def _toggle_connection(self) -> None:
        if self.client is not None:
            self.client.stop()
            self.client = None
            self.connect_button.config(text="Connect to backend")
            self._set_status("Disconnected", "#b45309")
            self._append_log("Disconnected.")
            return

        printer = self.printer_var.get().strip()
        if not printer:
            self._append_log("Select a printer before connecting.")
            return

        self.client = AgentClient(self.config, printer, self.state, self.events)
        self.client.start()
        self.connect_button.config(text="Disconnect")
        self._append_log(f"Connecting to {self.config.ws_url} with printer '{printer}'…")

    def _drain_events(self) -> None:
        try:
            while True:
                event = self.events.get_nowait()
                kind = event.get("kind", "info")
                message = event.get("message", "")
                self._append_log(f"[{kind.upper()}] {message}")
                if kind == "status":
                    connected = message.startswith("Connected")
                    self._set_status(message, "#0f766e" if connected else "#b45309")
        except queue.Empty:
            pass
        self.root.after(200, self._drain_events)

    def _set_status(self, text: str, color: str) -> None:
        self.status_var.set(text)
        self.status_label.config(foreground=color)

    def _append_log(self, message: str) -> None:
        stamp = datetime.now().strftime("%H:%M:%S")
        self.log.config(state="normal")
        self.log.insert("end", f"{stamp}  {message}\n")
        self.log.see("end")
        self.log.config(state="disabled")

    def _on_close(self) -> None:
        if self.client is not None:
            self.client.stop()
        self.root.destroy()
