import { spawnSync } from "node:child_process";

import { describe, expect, it } from "vitest";

const workspaceRoot = process.cwd();

function run(command: string) {
  return spawnSync(
    process.execPath,
    ["--import", "tsx", "scripts/compiler-cli.ts", command],
    {
      cwd: workspaceRoot,
      encoding: "utf8",
      env: { ...process.env, OPENAI_API_KEY: "" },
    },
  );
}

describe("compiler CLI exit contracts", () => {
  it("returns the stable expected-unavailable recorded contract", () => {
    const result = run("recorded");

    expect(result.status).toBe(20);
    expect(JSON.parse(result.stderr)).toMatchObject({
      code: "RECORDED_ARTIFACT_NOT_AVAILABLE",
    });
    expect(result.stdout).toBe("");
  });

  it("validates offline without a key or live call", () => {
    const result = run("validate");
    const output = JSON.parse(result.stdout) as Record<string, unknown>;

    expect(result.status).toBe(0);
    expect(output).toMatchObject({
      status: "P3A_OFFLINE_COMPILER_BOUNDARY_VALID",
      liveCallPerformed: false,
      heldOutContentIncluded: false,
    });
    expect(result.stderr).toBe("");
  });

  it("rejects live mode without an environment key before any request", () => {
    const result = run("live");

    expect(result.status).toBe(30);
    expect(JSON.parse(result.stderr)).toMatchObject({
      code: "LIVE_OUTPUT_PATH_REJECTED",
    });
    expect(result.stdout).toBe("");
  });
});
