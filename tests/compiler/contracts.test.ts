import { describe, expect, it } from "vitest";

import {
  FakeCompilerTransport,
  buildCompilerInputManifest,
  compileClaim,
  modelProposalSchema,
} from "../../packages/compiler/src/index.ts";
import {
  clone,
  makeAllCandidatesProposal,
  makeValidProposal,
} from "./helpers.ts";

const workspaceRoot = process.cwd();

describe("claim compiler structural contracts", () => {
  it("accepts a bounded meaningful-subset ModelProposal", async () => {
    const manifest = await buildCompilerInputManifest(workspaceRoot);
    const parsed = modelProposalSchema.safeParse(makeValidProposal(manifest));

    expect(parsed.success).toBe(true);
  });

  it("rejects model-defined deterministic authority fields", async () => {
    const manifest = await buildCompilerInputManifest(workspaceRoot);
    const proposal = makeValidProposal(manifest);
    const attempts = [
      { ...proposal, verdict: "PASS" },
      { ...proposal, PrimaryCost: [0] },
      { ...proposal, TieBreakKey: "model-defined" },
      {
        ...proposal,
        candidatePredicates: [
          {
            predicateId: "R05",
            evaluatorId: "model_defined_evaluator",
            requiredProbeIds: ["Q99"],
          },
        ],
      },
      {
        ...proposal,
        pathPolicy: { allowedPaths: ["packages/compiler/**"] },
      },
      {
        ...proposal,
        prohibitedModifications: [],
      },
    ];

    for (const attempt of attempts) {
      expect(modelProposalSchema.safeParse(attempt).success).toBe(false);
    }
  });

  it("rejects unknown and duplicate recommendation IDs", async () => {
    const manifest = await buildCompilerInputManifest(workspaceRoot);
    const unknown = clone(makeValidProposal(manifest)) as unknown as {
      recommendedProbeIds: string[];
    };
    unknown.recommendedProbeIds[0] = "Q99";

    const duplicate = clone(makeValidProposal(manifest));
    duplicate.recommendedPredicateIds[1] =
      duplicate.recommendedPredicateIds[0]!;

    expect(modelProposalSchema.safeParse(unknown).success).toBe(false);
    expect(modelProposalSchema.safeParse(duplicate).success).toBe(false);
  });

  it("keeps the complete universe structurally valid but rejects negative controls semantically", async () => {
    const manifest = await buildCompilerInputManifest(workspaceRoot);
    const proposal = makeAllCandidatesProposal(manifest);

    expect(modelProposalSchema.safeParse(proposal).success).toBe(true);
    await expect(
      compileClaim({
        manifest,
        transport: new FakeCompilerTransport({ proposal: () => proposal }),
      }),
    ).rejects.toMatchObject({
      code: "COMPILER_SEMANTIC_VALIDATION_FAILED",
      semanticDiagnostics: expect.arrayContaining([
        expect.objectContaining({ candidateId: "Q12" }),
        expect.objectContaining({ candidateId: "R10" }),
      ]),
    });
  });

  it("normalizes fake transport schema failures to a stable code", async () => {
    const manifest = await buildCompilerInputManifest(workspaceRoot);
    const transport = new FakeCompilerTransport({
      proposal: () => ({ schemaVersion: "invalid" }),
    });

    await expect(compileClaim({ manifest, transport })).rejects.toMatchObject({
      code: "COMPILER_OUTPUT_INVALID",
    });
  });
});
