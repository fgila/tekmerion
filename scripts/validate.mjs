import { spawnSync } from "node:child_process";
import process from "node:process";

const commands = [
  ["runtime:check", 0],
  ["format:check", 0],
  ["lint", 0],
  ["typecheck", 0],
  ["test:unit", 0],
  ["test:integration", 0],
  ["test:privacy", 0],
  ["verify:ground-truth-isolation", 0],
  ["test:repro", 0],
  ["build", 0],
  ["verify:claim", 20],
  // Keep the scanner last because verify:claim regenerates ignored state.
  ["scan:secrets", 0],
];

for (const [script, expectedStatus] of commands) {
  const result = spawnSync("npm", ["run", script], {
    cwd: process.cwd(),
    env: process.env,
    stdio: "inherit",
    shell: false,
  });
  if (result.error !== undefined || result.status !== expectedStatus) {
    console.error(
      `VALIDATION_ERROR: ${script} exited ${String(result.status)}; expected ${expectedStatus}.`,
    );
    process.exit(1);
  }
}

console.log(
  "P1A validation complete; verify:claim returned expected UNKNOWN (20).",
);
