import os
import platform
import subprocess
from pathlib import Path

IS_WINDOWS = platform.system() == "Windows"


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


def print_file(path: Path, printer_name: str) -> tuple[bool, str]:
    """Send a document to the OS print system for the selected printer."""
    if IS_WINDOWS:
        sumatra = _find_sumatra()
        if sumatra is not None:
            result = _run(
                [str(sumatra), "-print-to", printer_name, "-silent", str(path)],
                timeout=120,
            )
            return _print_result(result, "Sent to printer via SumatraPDF")

        script = f'Start-Process -FilePath "{path}" -Verb PrintTo -ArgumentList "{printer_name}"'
        result = _run(["powershell", "-NoProfile", "-Command", script], timeout=120)
        return _print_result(result, "Sent to printer via Windows print system")

    result = _run(["lp", "-d", printer_name, str(path)], timeout=120)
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
