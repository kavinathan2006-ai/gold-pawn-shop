import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const commands = [
  ["backend", process.execPath, ["server.js"], path.join(projectRoot, "backend")],
  ["frontend", process.execPath, ["node_modules/vite/bin/vite.js"], projectRoot],
];

const children = commands.map(([name, command, args, cwd]) => {
  const child = spawn(command, args, { cwd, stdio: "inherit" });
  child.on("exit", (code) => {
    if (code && code !== 0) console.error(`${name} stopped with exit code ${code}.`);
  });
  return child;
});

function stopAll() {
  children.forEach((child) => child.kill());
}

process.on("SIGINT", () => { stopAll(); process.exit(0); });
process.on("SIGTERM", () => { stopAll(); process.exit(0); });
