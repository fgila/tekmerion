import { spawnSync } from "node:child_process";
import { EventEmitter } from "node:events";
import { access, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { describe, expect, it, vi } from "vitest";

import {
  CompilerError,
  OPENAI_MODEL,
  REQUEST_TIMEOUT_MILLISECONDS,
  buildCompilerInputManifest,
} from "../../packages/compiler/src/index.ts";
import {
  type CompilerSignalSource,
  formatLiveLifecycleEvent,
  runLiveCommand,
} from "../../scripts/compiler-cli.ts";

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

  it("formats only the approved sanitized lifecycle fields", () => {
    expect(
      formatLiveLifecycleEvent({
        phase: "start",
        model: OPENAI_MODEL,
        attempt: 1,
        timeoutMs: REQUEST_TIMEOUT_MILLISECONDS,
        inputManifestDigest: "sha256:" + "a".repeat(64),
      }),
    ).toBe(
      [
        "COMPILER_LIVE_START",
        "  model=gpt-5.6-sol",
        "  attempt=1",
        "  timeout_ms=90000",
        `  input_manifest_digest=sha256:${"a".repeat(64)}`,
      ].join("\n"),
    );
    expect(
      formatLiveLifecycleEvent({
        phase: "response",
        attempt: 1,
        elapsedMs: 42,
        requestId: "resp_sanitized",
        returnedModel: "gpt-5.6-sol-2026-07-01",
      }),
    ).toBe(
      [
        "COMPILER_LIVE_RESPONSE",
        "  attempt=1",
        "  elapsed_ms=42",
        "  request_id=resp_sanitized",
        "  returned_model=gpt-5.6-sol-2026-07-01",
      ].join("\n"),
    );
    expect(
      formatLiveLifecycleEvent({
        phase: "error",
        attempt: 1,
        elapsedMs: 90_000,
        errorClass: "OPENAI_TIMEOUT",
        status: 408,
        code: "request_timeout",
        requestId: "req_sanitized",
      }),
    ).toBe(
      [
        "COMPILER_LIVE_ERROR",
        "  attempt=1",
        "  elapsed_ms=90000",
        "  error_class=OPENAI_TIMEOUT",
        "  status=408",
        "  code=request_timeout",
        "  request_id=req_sanitized",
      ].join("\n"),
    );
  });

  it("aborts on SIGINT with exit-class error and no partial candidate", async () => {
    const root = await mkdtemp(path.join(tmpdir(), "tekmerion-live-sigint-"));
    const relativePath = ".tekmerion/compiler/interrupted.json";
    const target = path.join(root, ...relativePath.split("/"));
    const signalSource = new EventEmitter() as EventEmitter &
      CompilerSignalSource;
    const lifecycle: string[] = [];
    const writeArtifact = vi.fn();
    try {
      const manifest = await buildCompilerInputManifest(workspaceRoot);
      const assertion = expect(
        runLiveCommand({
          workspaceRoot: root,
          relativePath,
          manifest,
          signalSource,
          lifecycleWriter: (message) => lifecycle.push(message),
          writeArtifact,
          createTransport: ({ signal, lifecycleReporter }) => ({
            mode: "live-candidate" as const,
            async compile({ manifest: inputManifest }) {
              lifecycleReporter({
                phase: "start",
                model: OPENAI_MODEL,
                attempt: 1,
                timeoutMs: REQUEST_TIMEOUT_MILLISECONDS,
                inputManifestDigest: inputManifest.inputManifestDigest,
              });
              return new Promise((_resolve, reject) => {
                const interrupt = () => {
                  lifecycleReporter({
                    phase: "error",
                    attempt: 1,
                    elapsedMs: 1,
                    errorClass: "OPENAI_REQUEST_INTERRUPTED",
                  });
                  reject(
                    new CompilerError({
                      code: "OPENAI_REQUEST_INTERRUPTED",
                      message: "Interrupted by the test signal.",
                      recoveryAction: "No candidate was written.",
                    }),
                  );
                };
                signal.addEventListener("abort", interrupt, { once: true });
                setImmediate(() => signalSource.emit("SIGINT"));
              });
            },
          }),
        }),
      ).rejects.toMatchObject({ code: "OPENAI_REQUEST_INTERRUPTED" });

      await assertion;

      expect(writeArtifact).not.toHaveBeenCalled();
      await expect(access(target)).rejects.toBeDefined();
      expect(signalSource.listenerCount("SIGINT")).toBe(0);
      expect(lifecycle).toHaveLength(2);
      expect(lifecycle[0]).toContain("COMPILER_LIVE_START");
      expect(lifecycle[1]).toBe(
        [
          "COMPILER_LIVE_ERROR",
          "  attempt=1",
          "  elapsed_ms=1",
          "  error_class=OPENAI_REQUEST_INTERRUPTED",
          "  code=none",
        ].join("\n"),
      );
      expect(lifecycle.join("\n")).not.toContain("instructions");
      expect(lifecycle.join("\n")).not.toContain("sourceExcerpts");
    } finally {
      await rm(root, { force: true, recursive: true });
    }
  });
});
