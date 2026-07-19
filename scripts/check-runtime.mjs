import { execFileSync } from "node:child_process";
import { realpathSync } from "node:fs";
import process from "node:process";

const EXPECTED_NODE = "24.15.0";
const EXPECTED_NPM = "11.12.1";

function fail(message) {
  console.error(`RUNTIME_ERROR: ${message}`);
  process.exitCode = 2;
}

if (process.platform !== "linux") {
  fail(`expected linux, received ${process.platform}`);
}

if (process.versions.node !== EXPECTED_NODE) {
  fail(`expected Node.js ${EXPECTED_NODE}, received ${process.versions.node}`);
}

let npmVersion;
try {
  npmVersion = execFileSync("npm", ["--version"], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  }).trim();
} catch {
  fail("npm executable is unavailable");
}

if (npmVersion !== undefined && npmVersion !== EXPECTED_NPM) {
  fail(`expected npm ${EXPECTED_NPM}, received ${npmVersion}`);
}

let repositoryPath;
try {
  repositoryPath = realpathSync(process.cwd());
} catch {
  fail("repository path is unavailable");
}
if (
  repositoryPath !== undefined &&
  (repositoryPath === "/mnt" || repositoryPath.startsWith("/mnt/"))
) {
  fail("repository must remain in the Linux filesystem");
}

if (process.exitCode === undefined) {
  console.log(
    `Runtime OK: linux, Node.js ${EXPECTED_NODE}, npm ${EXPECTED_NPM}`,
  );
}
