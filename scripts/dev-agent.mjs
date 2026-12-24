import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const agentDir = path.join(root, "apps", "agent");
const isWin = process.platform === "win32";
const venvPython = isWin
  ? path.join(agentDir, ".venv", "Scripts", "python.exe")
  : path.join(agentDir, ".venv", "bin", "python");

if (!existsSync(venvPython)) {
  console.error("Print Agent environment is not set up yet.");
  console.error("Run: npm run setup:agent");
  process.exit(1);
}

const result = spawnSync(venvPython, [path.join(agentDir, "main.py")], {
  cwd: agentDir,
  stdio: "inherit",
  env: process.env,
});

if (result.error) {
  console.error(result.error.message);
  process.exit(1);
}
process.exit(result.status ?? 0);
