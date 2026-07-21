import { describe, expect, it } from "vitest";

import {
  FakeCompilerTransport,
  buildCompilerInputManifest,
  claimCompilerCandidateSchema,
  compileClaim,
} from "../../packages/compiler/src/index.ts";
import { makeValidCandidate } from "./helpers.ts";

const workspaceRoot = process.cwd();

describe("claim compiler structural contracts", () => {
  it("accepts the bounded full-universe synthetic candidate", async () => {
    const manifest = await buildCompilerInputManifest(workspaceRoot);
    const parsed = claimCompilerCandidateSchema.safeParse(
      makeValidCandidate(manifest),
    );

    expect(parsed.success).toBe(true);
  });

  it("rejects missing and model-defined authority fields", async () => {
    const manifest = await buildCompilerInputManifest(workspaceRoot);
    const candidate = makeValidCandidate(manifest);
    const { claimSpec: _claimSpec, ...missing } = candidate;
    void _claimSpec;
    const unknown = {
      ...candidate,
      verdict: "PASS",
      PrimaryCost: [0],
      TieBreakKey: "model-defined",
    };

    expect(claimCompilerCandidateSchema.safeParse(missing).success).toBe(false);
    expect(claimCompilerCandidateSchema.safeParse(unknown).success).toBe(false);
  });

  it("rejects unknown obligations, candidates, and evaluators", async () => {
    const manifest = await buildCompilerInputManifest(workspaceRoot);
    const candidate = makeValidCandidate(manifest);

    const unknownObligation = structuredClone(candidate) as unknown as {
      claimSpec: { obligationIds: string[] };
    };
    unknownObligation.claimSpec.obligationIds[0] = "A99";

    const unknownCandidate = structuredClone(candidate) as unknown as {
      candidateProbes: Array<{ probeId: string }>;
    };
    unknownCandidate.candidateProbes[0]!.probeId = "Q99";

    const unsupportedEvaluator = structuredClone(candidate) as unknown as {
      candidatePredicates: Array<{ evaluatorId: string }>;
    };
    unsupportedEvaluator.candidatePredicates[0]!.evaluatorId =
      "model_defined_evaluator";

    expect(
      claimCompilerCandidateSchema.safeParse(unknownObligation).success,
    ).toBe(false);
    expect(
      claimCompilerCandidateSchema.safeParse(unknownCandidate).success,
    ).toBe(false);
    expect(
      claimCompilerCandidateSchema.safeParse(unsupportedEvaluator).success,
    ).toBe(false);
  });

  it("enforces the candidate bounds", async () => {
    const manifest = await buildCompilerInputManifest(workspaceRoot);
    const candidate = makeValidCandidate(manifest);
    const tooManyProbes = {
      ...candidate,
      candidateProbes: [
        ...candidate.candidateProbes,
        candidate.candidateProbes[0],
      ],
    };

    expect(claimCompilerCandidateSchema.safeParse(tooManyProbes).success).toBe(
      false,
    );
  });

  it("normalizes fake transport schema failures to a stable code", async () => {
    const manifest = await buildCompilerInputManifest(workspaceRoot);
    const transport = new FakeCompilerTransport({
      candidate: () => ({ schemaVersion: "invalid" }),
    });

    await expect(compileClaim({ manifest, transport })).rejects.toMatchObject({
      code: "COMPILER_OUTPUT_INVALID",
    });
  });
});
