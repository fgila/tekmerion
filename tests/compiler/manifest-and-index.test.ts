import { describe, expect, it } from "vitest";

import {
  buildCompilerInputManifest,
  buildDeterministicSymbolIndex,
  computeInputManifestDigest,
  validateInputManifest,
} from "../../packages/compiler/src/index.ts";

const workspaceRoot = process.cwd();

describe("minimized compiler input and deterministic symbol index", () => {
  it("builds byte-stable manifests and indexes", async () => {
    const firstManifest = await buildCompilerInputManifest(workspaceRoot);
    const secondManifest = await buildCompilerInputManifest(workspaceRoot);
    const firstIndex = await buildDeterministicSymbolIndex(workspaceRoot);
    const secondIndex = await buildDeterministicSymbolIndex(workspaceRoot);

    expect(secondManifest).toEqual(firstManifest);
    expect(secondIndex).toEqual(firstIndex);
    expect(firstManifest.symbolIndex.entries).toHaveLength(12);
    expect(firstManifest.sourceExcerpts).toHaveLength(12);
    expect(
      firstManifest.sourceExcerpts.every(
        (excerpt) =>
          excerpt.trust === "untrusted-quoted-repository-data" &&
          excerpt.lines.length <= 16,
      ),
    ).toBe(true);
  });

  it("contains no scenario, held-out payload, ground truth, Git, prompt, or manifest content", async () => {
    const manifest = await buildCompilerInputManifest(workspaceRoot);
    const serialized = JSON.stringify(manifest);
    const prohibitedKeys = [
      "scenarioId",
      "faultFamily",
      "expectedVerdict",
      "groundTruth",
      "partition",
      "injector",
      "commit",
      "branch",
      "held-out payload",
      "rawUserPrompt",
      "rawActionManifest",
    ];

    for (const key of prohibitedKeys) {
      expect(serialized).not.toContain(`"${key}"`);
    }
    expect(manifest.baselineTelemetryFieldNames.length).toBeGreaterThan(0);
  });

  it("rejects semantic edits with a stale digest and control-plane keys", async () => {
    const manifest = await buildCompilerInputManifest(workspaceRoot);
    const stale = structuredClone(manifest);
    stale.baselineTelemetryFieldNames[0] = "tekmerion.edited";

    expect(() => validateInputManifest(stale)).toThrowError(
      expect.objectContaining({ code: "COMPILER_INPUT_INVALID" }),
    );

    const { inputManifestDigest: _digest, ...unsigned } = manifest;
    void _digest;
    const withControlPlane = {
      ...unsigned,
      scenarioId: "forbidden",
    };
    const resigned = {
      ...withControlPlane,
      inputManifestDigest: computeInputManifestDigest(
        withControlPlane as typeof unsigned,
      ),
    };
    expect(() => validateInputManifest(resigned)).toThrowError(
      expect.objectContaining({ code: "COMPILER_INPUT_INVALID" }),
    );
  });
});
