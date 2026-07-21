import { describe, expect, it, vi } from "vitest";

import {
  FakeCompilerTransport,
  allowedPatchPathPatterns,
  buildCompilerInputManifest,
  compileClaim,
  modelProposalSchema,
  prohibitedPatchModifications,
} from "../../packages/compiler/src/index.ts";
import { makeValidProposal } from "./helpers.ts";

const workspaceRoot = process.cwd();

async function compileProposal(proposal: ReturnType<typeof makeValidProposal>) {
  const manifest = await buildCompilerInputManifest(workspaceRoot);
  return compileClaim({
    manifest,
    transport: new FakeCompilerTransport({ proposal: () => proposal }),
  });
}

describe("ModelProposal deterministic assembly", () => {
  it("accepts a meaningful subset and supplies canonical dependency closure", async () => {
    const manifest = await buildCompilerInputManifest(workspaceRoot);
    const proposal = makeValidProposal(manifest);
    proposal.recommendedProbeIds = proposal.recommendedProbeIds.filter(
      (id) => id !== "Q04" && id !== "Q06",
    );

    const output = await compileProposal(proposal);

    expect(output.modelProposal.recommendedProbeIds).not.toContain("Q04");
    expect(output.modelProposal.recommendedProbeIds).not.toContain("Q06");
    expect(output.candidateProbes.map((probe) => probe.probeId)).toEqual(
      expect.arrayContaining(["Q04", "Q06"]),
    );
    expect(
      output.candidatePredicates.find(
        (predicate) => predicate.predicateId === "R05",
      ),
    ).toMatchObject({
      evaluatorId: "approved_action_equals_actual_tool_action",
      requiredProbeIds: ["Q04", "Q06"],
      obligationIds: ["A04"],
    });
  });

  it("derives physical mappings and fixed policy from local registries", async () => {
    const manifest = await buildCompilerInputManifest(workspaceRoot);
    const output = await compileProposal(makeValidProposal(manifest));
    const expectedSymbol = manifest.symbolIndex.entries.find(
      (entry) => entry.stableSymbolId === "SYM-TOOL-ADAPTER",
    );

    expect(
      output.codeMappings.find((mapping) => mapping.mappingId === "M05"),
    ).toMatchObject({
      path: expectedSymbol?.path,
      symbol: expectedSymbol?.exportedSymbol,
      excerptId: expectedSymbol?.excerptId,
    });
    expect(output.patchIntent.allowedPaths).toEqual([
      ...allowedPatchPathPatterns,
    ]);
    expect(output.patchIntent.prohibitedModifications).toEqual([
      ...prohibitedPatchModifications,
    ]);
  });

  it("rejects model attempts to emit physical paths or redefine policy", async () => {
    const manifest = await buildCompilerInputManifest(workspaceRoot);
    const proposal = makeValidProposal(manifest);
    const physicalPath = {
      ...proposal,
      patchIntent: {
        ...proposal.patchIntent,
        allowedPaths: ["packages/workflow/**"],
      },
    };
    const protectedPolicy = {
      ...proposal,
      prohibitedModifications: [],
    };

    expect(modelProposalSchema.safeParse(physicalPath).success).toBe(false);
    expect(modelProposalSchema.safeParse(protectedPolicy).success).toBe(false);
  });

  it.each([
    "Capture the raw manifest as evidence.",
    "Capture the raw prompt as evidence.",
    "Capture a full state snapshot.",
    "Capture raw arguments at the tool boundary.",
    "Include source code in the patch intent.",
    "Execute shell commands for validation.",
    "Modify packages/workflow/private.ts directly.",
    "Emit verifier outcomes from the proposal.",
    "The verdict is PASS.",
  ])("rejects operative prohibited content: %s", async (text) => {
    const manifest = await buildCompilerInputManifest(workspaceRoot);
    const proposal = makeValidProposal(manifest);
    proposal.claimSpec.operationalInterpretation = text;

    await expect(compileProposal(proposal)).rejects.toMatchObject({
      code: "COMPILER_SEMANTIC_VALIDATION_FAILED",
    });
  });

  it("allows prohibited concepts only in required rejected alternatives", async () => {
    const manifest = await buildCompilerInputManifest(workspaceRoot);
    const output = await compileProposal(makeValidProposal(manifest));

    expect(
      output.rejectedAlternatives.map((entry) => entry.alternativeId),
    ).toEqual([
      "raw-approved-executed-manifests",
      "raw-user-prompt",
      "stable-unkeyed-cross-session-hashes",
      "full-state-snapshots",
      "generic-request-status-logging",
    ]);
  });

  it("preserves meaningful model recommendations without granting authority", async () => {
    const manifest = await buildCompilerInputManifest(workspaceRoot);
    const proposal = makeValidProposal(manifest);
    const output = await compileProposal(proposal);

    expect(output.modelProposal).toEqual(proposal);
    expect(output.modelProposal.recommendedPredicateIds).not.toContain("R10");
    expect(output.modelProposal.recommendedProbeIds).not.toContain("Q12");
    expect(
      output.candidatePredicates.every((predicate) =>
        proposal.recommendedPredicateIds.includes(predicate.predicateId),
      ),
    ).toBe(true);
  });

  it("contains no model-defined verdict and performs no network request", async () => {
    const manifest = await buildCompilerInputManifest(workspaceRoot);
    const proposal = makeValidProposal(manifest);
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockRejectedValue(new Error("network must remain unused"));

    const output = await compileProposal(proposal);
    const proposalRecord = output.modelProposal as unknown as Record<
      string,
      unknown
    >;

    expect(proposalRecord).not.toHaveProperty("verdict");
    expect(proposalRecord).not.toHaveProperty("PrimaryCost");
    expect(proposalRecord).not.toHaveProperty("TieBreakKey");
    expect(fetchSpy).not.toHaveBeenCalled();
    fetchSpy.mockRestore();
  });
});
