import { spawn, type ChildProcess } from "node:child_process";
import process from "node:process";

import { validateJudgeFixtures } from "./judge-lib.ts";

const port = 31_27;
const baseUrl = "http://127.0.0.1:" + String(port);
const requiredText = [
  "TEKMERION",
  "PROOF SURFACE COMPILER",
  "Compile an operational guarantee into evidence your system can verify.",
  "Compiles operational guarantees into the bounded evidence and deterministic relationships required to evaluate them.",
  "Every irreversible execution must match the action and claim-relevant state approved by the user, using a fresh and non-replayable approval.",
  "Approval integrity for autonomous execution.",
  "Compile the guarantee",
  "VALIDATED",
  "CANDIDATE PLAN",
  "SELECTOR MECHANICS TESTED",
  "NOT YET EVALUATED",
  "Compile the guarantee",
  "Inspect the proof plan",
  "Materialize the validated slice",
  "Verify the capability change",
] as const;
const forbiddenText = [
  "APPROVAL INTEGRITY COMPILER",
  "OPERATIONAL EVIDENCE COMPILER",
  "PHASE A",
  "HUMAN VISUAL REVIEW REQUIRED",
  "Run the approved deployment",
  'data-workbench-stage="1"',
] as const;

function stop(child: ChildProcess): void {
  if (child.pid === undefined) return;
  try {
    process.kill(-child.pid, "SIGTERM");
  } catch {
    child.kill("SIGTERM");
  }
}

async function waitForPage(): Promise<Response> {
  let lastError: unknown;
  for (let attempt = 0; attempt < 60; attempt += 1) {
    try {
      const response = await fetch(baseUrl + "/");
      if (response.ok) return response;
      lastError = new Error("HTTP_" + String(response.status));
    } catch (error) {
      lastError = error;
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error(
    "JUDGE_ROUTE_UNAVAILABLE:" +
      (lastError instanceof Error ? lastError.name : "unknown"),
  );
}

const data = await validateJudgeFixtures(process.cwd());
const environment = { ...process.env };
delete environment.OPENAI_API_KEY;
const child = spawn(
  "npm",
  [
    "run",
    "start",
    "--workspace",
    "@tekmerion/web",
    "--",
    "--port",
    String(port),
  ],
  {
    cwd: process.cwd(),
    detached: true,
    env: environment,
    stdio: ["ignore", "pipe", "pipe"],
    shell: false,
  },
);
let stderr = "";
child.stderr?.on("data", (chunk: Buffer) => {
  stderr += chunk.toString("utf8");
});
try {
  const response = await waitForPage();
  const html = await response.text();
  for (const expected of requiredText) {
    if (!html.includes(expected)) {
      throw new Error("JUDGE_RENDERED_STATUS_MISSING:" + expected);
    }
  }
  for (const forbidden of forbiddenText) {
    if (html.includes(forbidden)) {
      throw new Error("JUDGE_WORKBENCH_FORBIDDEN_CONTENT:" + forbidden);
    }
  }
  const primaryActionCount = html.match(/<button/gu)?.length ?? 0;
  if (primaryActionCount !== 1) {
    throw new Error("JUDGE_PRIMARY_ACTION_COUNT_INVALID");
  }
  const pipelineStepCount =
    html.match(/class="pipeline-step(?: [^"]*)?"/gu)?.length ?? 0;
  if (pipelineStepCount !== 4) {
    throw new Error("JUDGE_PIPELINE_STEP_COUNT_INVALID");
  }
  const health = await fetch(baseUrl + "/api/health");
  if (!health.ok) throw new Error("JUDGE_HEALTH_ROUTE_FAILED");
  const healthBody = (await health.json()) as unknown;
  if (
    healthBody === null ||
    typeof healthBody !== "object" ||
    !("mode" in healthBody) ||
    healthBody.mode !== "recorded-no-key"
  ) {
    throw new Error("JUDGE_HEALTH_MODE_INVALID");
  }
  process.stdout.write(
    [
      "JUDGE_CHECK_OK",
      "url=" + baseUrl + "/",
      "http_status=" + String(response.status),
      "baseline=" + data.baseline.a04,
      "selected_compliant=" + data.selected.compliantA04,
      "selected_ff01=" + data.selected.ff01A04,
      "hero=" + data.selected.hero,
      "patch_checksum=" + data.patch.checksum,
      "network=localhost-only",
    ].join("\n") + "\n",
  );
} catch (error) {
  if (stderr.length > 0) process.stderr.write(stderr.slice(0, 2_000));
  throw error;
} finally {
  stop(child);
}
