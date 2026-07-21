import { spawn, type ChildProcess } from "node:child_process";
import process from "node:process";

import { validateJudgeFixtures } from "./judge-lib.ts";

const port = 31_27;
const baseUrl = "http://127.0.0.1:" + String(port);
const requiredText = [
  "LOCAL REPLAY",
  "Can your system prove it executed what a human approved?",
  "This demo fully validates action equivalence:",
  "Run two worlds",
  "Inspect current logs",
  "Compile missing evidence",
  "Review the Codex patch",
  "Re-run verification",
  "HUMAN APPROVED",
  "version 1.4.2",
  "version 1.4.3",
  "CURRENT LOGS CANNOT TELL",
  "GPT-5.6 proposes the evidence. It does not issue the verdict.",
  "EXECUTION MATCHES APPROVAL",
  "EXECUTION DIFFERS FROM APPROVAL",
  "EVIDENCE COULD NOT BE EVALUATED",
  "NOT FULLY VALIDATED IN THIS MVP",
  "UNTESTABLE WITH CURRENT EVIDENCE",
  "recorded-reviewed",
  "Codex-materialized",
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
  const renderedStepCount =
    html.match(/aria-controls="demo-panel-/gu)?.length ?? 0;
  if (renderedStepCount !== 5) {
    throw new Error("JUDGE_GUIDED_STEP_COUNT_INVALID");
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
