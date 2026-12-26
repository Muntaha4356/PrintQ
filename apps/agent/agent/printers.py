import os
import platform
import subprocess
from dataclasses import dataclass
from pathlib import Path

IS_WINDOWS = platform.system() == "Windows"


@dataclass(frozen=True)
class PrintOptions:
    """Mirrors the `options` object the backend sends with every print_job
    message (see apps/api/src/agent/agent.gateway.ts sendJobTo)."""

    color: bool = False
    sides: str = "single"
    copies: int = 1

    @classmethod
    def from_dict(cls, data: dict) -> "PrintOptions":
        copies = data.get("copies", 1)
        try:
            copies = max(1, int(copies))
        except (TypeError, ValueError):
            copies = 1
        return cls(
            color=bool(data.get("color", False)),
            sides="double" if data.get("sides") == "double" else "single",
            copies=copies,
        )


def _run(args: list[str], timeout: int = 30) -> subprocess.CompletedProcess[str] | None:
    try:
        return subprocess.run(args, capture_output=True, text=True, timeout=timeout)
    except (OSError, subprocess.SubprocessError):
        return None


def list_printers() -> list[str]:
    """Return names of printers installed on this computer."""
    if IS_WINDOWS:
        result = _run(
            [
                "powershell",
                "-NoProfile",
                "-Command",
                "Get-Printer | Select-Object -ExpandProperty Name",
            ]
        )
        if result is None or result.returncode != 0:
            return []
        return [line.strip() for line in result.stdout.splitlines() if line.strip()]

    result = _run(["lpstat", "-a"])
    if result is None or result.returncode != 0:
        return []
    printers: list[str] = []
    for line in result.stdout.splitlines():
        parts = line.split()
        if parts:
            printers.append(parts[0])
    return printers


def _find_sumatra() -> Path | None:
    candidates = [
        Path(r"C:\Program Files\SumatraPDF\SumatraPDF.exe"),
        Path(r"C:\Program Files (x86)\SumatraPDF\SumatraPDF.exe"),
        Path(os.getenv("LOCALAPPDATA", r"C:\Users\Public")) / "SumatraPDF" / "SumatraPDF.exe",
    ]
    for candidate in candidates:
        if candidate.exists():
            return candidate
    return None


def _sumatra_settings(options: PrintOptions) -> str:
    # SumatraPDF -print-settings is a comma-separated list, e.g. "2x,duplex,color".
    # See https://www.sumatrapdfreader.org/docs/Command-line-arguments
    parts = [f"{options.copies}x"]
    parts.append("duplex" if options.sides == "double" else "simplex")
    parts.append("color" if options.color else "monochrome")
    return ",".join(parts)


def _cups_args(options: PrintOptions) -> list[str]:
    args = ["-n", str(options.copies)]
    args += [
        "-o",
        "sides=two-sided-long-edge" if options.sides == "double" else "sides=one-sided",
    ]
    args += ["-o", "ColorModel=RGB" if options.color else "ColorModel=Gray"]
    return args


def print_file(
    path: Path, printer_name: str, options: PrintOptions | None = None
) -> tuple[bool, str]:
    """Send a document to the OS print system for the selected printer,
    applying color/duplex/copies when the print pipeline supports it."""
    options = options or PrintOptions()

    if IS_WINDOWS:
        sumatra = _find_sumatra()
        if sumatra is not None:
            result = _run(
                [
                    str(sumatra),
                    "-print-to",
                    printer_name,
                    "-print-settings",
                    _sumatra_settings(options),
                    "-silent",
                    str(path),
                ],
                timeout=120,
            )
            return _print_result(result, "Sent to printer via SumatraPDF")

        # Fallback has no way to pass print settings through the shell verb,
        # so color/duplex/copies are not honored here — only the printer
        # selection is. Install SumatraPDF for full option support.
        script = f'Start-Process -FilePath "{path}" -Verb PrintTo -ArgumentList "{printer_name}"'
        result = _run(["powershell", "-NoProfile", "-Command", script], timeout=120)
        ok, detail = _print_result(result, "Sent to printer via Windows print system")
        if ok and (options.copies != 1 or options.sides == "double" or options.color):
            detail += " (color/duplex/copies not applied — SumatraPDF not found)"
        return ok, detail

    args = ["lp", "-d", printer_name, *_cups_args(options), str(path)]
    result = _run(args, timeout=120)
    return _print_result(result, "Sent to printer via CUPS")


def _print_result(
    result: subprocess.CompletedProcess[str] | None, success_message: str
) -> tuple[bool, str]:
    if result is None:
        return False, "Print system command could not be started"
    if result.returncode != 0:
        detail = (result.stderr or result.stdout or "Print command failed").strip()
        return False, detail[:500]
    return True, (result.stdout.strip() or success_message)
