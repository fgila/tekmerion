import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

import { readProjectStateBytes } from "@tekmerion/telemetry";

describe("project-state file boundaries", () => {
  let workspaceRoot: string;

  beforeEach(() => {
    workspaceRoot = mkdtempSync(join(tmpdir(), "tekmerion-p1a-state-"));
    mkdirSync(resolve(workspaceRoot, ".tekmerion/telemetry"), {
      recursive: true,
    });
  });

  afterEach(() => {
    rmSync(workspaceRoot, { recursive: true, force: true });
  });

  test("rejects directories before opening them", () => {
    mkdirSync(resolve(workspaceRoot, ".tekmerion/telemetry/directory"));
    expect(() =>
      readProjectStateBytes(workspaceRoot, "telemetry/directory"),
    ).toThrow("PROJECT_STATE_TARGET_UNSAFE");
  });

  test("rejects a FIFO before a read can block", () => {
    const fifo = resolve(workspaceRoot, ".tekmerion/telemetry/pipe");
    execFileSync("mkfifo", [fifo]);
    expect(() =>
      readProjectStateBytes(workspaceRoot, "telemetry/pipe"),
    ).toThrow("PROJECT_STATE_TARGET_UNSAFE");
  });

  test("rejects current-directory path segments", () => {
    expect(() =>
      readProjectStateBytes(workspaceRoot, "telemetry/./run.jsonl"),
    ).toThrow("PROJECT_STATE_PATH_INVALID");
  });
});
