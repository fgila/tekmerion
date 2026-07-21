import { spawnSync } from "node:child_process";
import { EventEmitter } from "node:events";
import { access, mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { describe, expect, it, vi } from "vitest";

import {
  CLAIM_COMPILER_OUTPUT_SCHEMA_VERSION,
  COMPILER_PROVENANCE_SCHEMA_VERSION,
  CompilerError,
  type CompilerTransport,
  OPENAI_MODEL,
  PROMPT_TEMPLATE_VERSION,
  REQUEST_TIMEOUT_MILLISECONDS,
  buildCompilerInputManifest,
} from "../../packages/compiler/src/index.ts";
import {
  type CompilerSignalSource,
  formatLiveLifecycleEvent,
  runLiveCommand,
} from "../../scripts/compiler-cli.ts";
import { makeValidProposal } from "./helpers.ts";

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

function liveRejectedTransport(): CompilerTransport {
  return {
    mode: "live-candidate",
    async compile({ manifest }) {
      const proposal = makeValidProposal(manifest);
      proposal.recommendedProbeIds.push("Q12");
      return {
        proposal,
        provenance: {
          schemaVersion: COMPILER_PROVENANCE_SCHEMA_VERSION,
          requestedModel: OPENAI_MODEL,
          returnedModel: OPENAI_MODEL,
          responseId: "resp_cli_rejected",
          timestamp: "2026-07-20T00:00:00.000Z",
          tokenUsage: {
            inputTokens: 1,
            outputTokens: 1,
            reasoningTokens: 0,
            totalTokens: 2,
          },
          inputManifestDigest: manifest.inputManifestDigest,
          outputSchemaVersion: CLAIM_COMPILER_OUTPUT_SCHEMA_VERSION,
          promptTemplateVersion: PROMPT_TEMPLATE_VERSION,
          mode: "live-candidate",
          retryCount: 0,
          reviewStatus: "pending-human-review",
        },
      };
    },
  };
}

describe("compiler CLI exit contracts", () => {
  it("validates the human-reviewed recorded artifact without a key", () => {
    const result = run("recorded");
    const output = JSON.parse(result.stdout) as Record<string, unknown>;

    expect(result.status).toBe(0);
    expect(output).toMatchObject({
      status: "RECORDED_COMPILER_ARTIFACT_VALID",
      mode: "recorded-reviewed",
      outputSemanticDigest:
        "sha256:2d8ae65a16dbe1c4063368f3cf7275d57b692ad66402c033a79bbdd03096d879",
    });
    expect(result.stderr).toBe("");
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

  it("leaves quarantine absent when --rejected-output is not supplied", async () => {
    const root = await mkdtemp(path.join(tmpdir(), "tekmerion-no-quarantine-"));
    const relativePath = ".tekmerion/compiler/candidate.json";
    const rejectedRelativePath = ".tekmerion/compiler/rejected-proposal.json";
    const writeArtifact = vi.fn();
    const writeRejectedArtifact = vi.fn();
    try {
      const manifest = await buildCompilerInputManifest(workspaceRoot);
      await expect(
        runLiveCommand({
          workspaceRoot: root,
          relativePath,
          manifest,
          writeArtifact,
          writeRejectedArtifact,
          createTransport: () => liveRejectedTransport(),
        }),
      ).rejects.toMatchObject({
        code: "COMPILER_SEMANTIC_VALIDATION_FAILED",
      });

      expect(writeArtifact).not.toHaveBeenCalled();
      expect(writeRejectedArtifact).not.toHaveBeenCalled();
      await expect(
        access(path.join(root, ...rejectedRelativePath.split("/"))),
      ).rejects.toBeDefined();
    } finally {
      await rm(root, { force: true, recursive: true });
    }
  });

  it("writes quarantine only for an explicit structurally-valid semantic rejection", async () => {
    const root = await mkdtemp(path.join(tmpdir(), "tekmerion-quarantine-"));
    const relativePath = ".tekmerion/compiler/candidate.json";
    const rejectedRelativePath = ".tekmerion/compiler/rejected-proposal.json";
    const writeArtifact = vi.fn();
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockRejectedValue(new Error("network must remain unused"));
    try {
      const manifest = await buildCompilerInputManifest(workspaceRoot);
      await expect(
        runLiveCommand({
          workspaceRoot: root,
          relativePath,
          rejectedRelativePath,
          manifest,
          writeArtifact,
          createTransport: () => liveRejectedTransport(),
        }),
      ).rejects.toMatchObject({
        code: "COMPILER_SEMANTIC_VALIDATION_FAILED",
      });

      expect(writeArtifact).not.toHaveBeenCalled();
      expect(fetchSpy).not.toHaveBeenCalled();
      await expect(
        access(path.join(root, ...relativePath.split("/"))),
      ).rejects.toBeDefined();
      const rejected = JSON.parse(
        await readFile(
          path.join(root, ...rejectedRelativePath.split("/")),
          "utf8",
        ),
      ) as Record<string, unknown>;
      expect(rejected).toMatchObject({
        mode: "live-rejected",
        reviewStatus: "rejected-by-policy",
        responseId: "resp_cli_rejected",
      });
    } finally {
      fetchSpy.mockRestore();
      await rm(root, { force: true, recursive: true });
    }
  });

  it("does not quarantine transport failures", async () => {
    const root = await mkdtemp(
      path.join(tmpdir(), "tekmerion-transport-failure-"),
    );
    const writeArtifact = vi.fn();
    const writeRejectedArtifact = vi.fn();
    try {
      const manifest = await buildCompilerInputManifest(workspaceRoot);
      await expect(
        runLiveCommand({
          workspaceRoot: root,
          relativePath: ".tekmerion/compiler/candidate.json",
          rejectedRelativePath: ".tekmerion/compiler/rejected-proposal.json",
          manifest,
          writeArtifact,
          writeRejectedArtifact,
          createTransport: () => ({
            mode: "live-candidate",
            async compile() {
              throw new CompilerError({
                code: "OPENAI_TIMEOUT",
                message: "Synthetic timeout.",
                recoveryAction: "No files are written.",
              });
            },
          }),
        }),
      ).rejects.toMatchObject({ code: "OPENAI_TIMEOUT" });

      expect(writeArtifact).not.toHaveBeenCalled();
      expect(writeRejectedArtifact).not.toHaveBeenCalled();
      await expect(access(path.join(root, ".tekmerion"))).rejects.toBeDefined();
    } finally {
      await rm(root, { force: true, recursive: true });
    }
  });

  it.each([
    "OPENAI_AUTHENTICATION_FAILED",
    "OPENAI_AUTHORIZATION_FAILED",
    "OPENAI_QUOTA_EXCEEDED",
    "OPENAI_SAFETY_REFUSAL",
    "OPENAI_REQUEST_FAILED",
  ] as const)("does not quarantine %s failures", async (code) => {
    const root = await mkdtemp(
      path.join(tmpdir(), "tekmerion-upstream-failure-"),
    );
    const writeArtifact = vi.fn();
    const writeRejectedArtifact = vi.fn();
    try {
      const manifest = await buildCompilerInputManifest(workspaceRoot);
      await expect(
        runLiveCommand({
          workspaceRoot: root,
          relativePath: ".tekmerion/compiler/candidate.json",
          rejectedRelativePath: ".tekmerion/compiler/rejected-proposal.json",
          manifest,
          writeArtifact,
          writeRejectedArtifact,
          createTransport: () => ({
            mode: "live-candidate",
            async compile() {
              throw new CompilerError({
                code,
                message: "Synthetic upstream failure.",
                recoveryAction: "No files are written.",
              });
            },
          }),
        }),
      ).rejects.toMatchObject({ code });

      expect(writeArtifact).not.toHaveBeenCalled();
      expect(writeRejectedArtifact).not.toHaveBeenCalled();
      await expect(access(path.join(root, ".tekmerion"))).rejects.toBeDefined();
    } finally {
      await rm(root, { force: true, recursive: true });
    }
  });

  it("does not quarantine a structurally invalid result", async () => {
    const root = await mkdtemp(
      path.join(tmpdir(), "tekmerion-structural-failure-"),
    );
    const writeArtifact = vi.fn();
    const writeRejectedArtifact = vi.fn();
    try {
      const manifest = await buildCompilerInputManifest(workspaceRoot);
      await expect(
        runLiveCommand({
          workspaceRoot: root,
          relativePath: ".tekmerion/compiler/candidate.json",
          rejectedRelativePath: ".tekmerion/compiler/rejected-proposal.json",
          manifest,
          writeArtifact,
          writeRejectedArtifact,
          createTransport: () => ({
            mode: "live-candidate",
            async compile() {
              return {
                proposal: { schemaVersion: "invalid" },
                provenance: { mode: "live-candidate" },
              };
            },
          }),
        }),
      ).rejects.toMatchObject({ code: "COMPILER_OUTPUT_INVALID" });

      expect(writeArtifact).not.toHaveBeenCalled();
      expect(writeRejectedArtifact).not.toHaveBeenCalled();
      await expect(access(path.join(root, ".tekmerion"))).rejects.toBeDefined();
    } finally {
      await rm(root, { force: true, recursive: true });
    }
  });

  it("aborts on SIGINT with exit-class error and no partial candidate", async () => {
    const root = await mkdtemp(path.join(tmpdir(), "tekmerion-live-sigint-"));
    const relativePath = ".tekmerion/compiler/interrupted.json";
    const target = path.join(root, ...relativePath.split("/"));
    const rejectedRelativePath =
      ".tekmerion/compiler/interrupted-rejected.json";
    const rejectedTarget = path.join(root, ...rejectedRelativePath.split("/"));
    const signalSource = new EventEmitter() as EventEmitter &
      CompilerSignalSource;
    const lifecycle: string[] = [];
    const writeArtifact = vi.fn();
    const writeRejectedArtifact = vi.fn();
    try {
      const manifest = await buildCompilerInputManifest(workspaceRoot);
      const assertion = expect(
        runLiveCommand({
          workspaceRoot: root,
          relativePath,
          manifest,
          rejectedRelativePath,
          signalSource,
          lifecycleWriter: (message) => lifecycle.push(message),
          writeArtifact,
          writeRejectedArtifact,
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
      expect(writeRejectedArtifact).not.toHaveBeenCalled();
      await expect(access(rejectedTarget)).rejects.toBeDefined();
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
