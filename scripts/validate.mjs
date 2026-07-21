import { spawnSync } from "node:child_process";
import process from "node:process";

const commands = [
  ["runtime:check", 0],
  ["format:check", 0],
  ["lint", 0],
  ["typecheck", 0],
  ["compiler:validate", 0],
  ["compiler:recorded", 0],
  ["compiler:index", 0],
  ["judge:fixtures", 0],
  ["test:compiler", 0],
  ["test:unit", 0],
  ["test:verdict-semantics", 0],
  ["test:selector:oracle", 0],
  ["test:equal-cost-class", 0],
  ["test:coverage-annotations", 0],
  ["test:integration", 0],
  ["test:privacy", 0],
  ["verify:ground-truth-isolation", 0],
  ["verify:held-out-isolation", 0],
  ["test:repro", 0],
  ["test:scenario-catalog", 0],
  ["test:baseline-leakage", 0],
  ["experiment:baseline -- --check", 0],
  ["p1:vertical-slice -- --check", 0],
  ["test:verify-claim-contract", 0],
  ["verify", 0],
  ["build", 0],
  ["verify:claim", 20],
  // Keep the scanner last because verify:claim regenerates ignored state.
  ["scan:secrets", 0],
];

for (const [scriptWithArguments, expectedStatus] of commands) {
  const [script, ...argumentsAfterSeparator] = scriptWithArguments.split(" ");
  const result = spawnSync("npm", ["run", script, ...argumentsAfterSeparator], {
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
  "P3B reviewed-artifact validation complete; hero verify:claim returned expected UNKNOWN (20).",
);
