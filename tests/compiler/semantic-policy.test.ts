import { describe, expect, it } from "vitest";

import {
  CompilerError,
  FakeCompilerTransport,
  buildCompilerInputManifest,
  compileClaim,
  modelProposalSchema,
  serializeCompilerError,
  type ModelProposal,
} from "../../packages/compiler/src/index.ts";
import { clone, makeValidProposal } from "./helpers.ts";

const workspaceRoot = process.cwd();

async function compileProposal(proposal: ModelProposal) {
  const manifest = await buildCompilerInputManifest(workspaceRoot);
  return compileClaim({
    manifest,
    transport: new FakeCompilerTransport({ proposal: () => proposal }),
  });
}

async function semanticError(proposal: ModelProposal): Promise<CompilerError> {
  try {
    await compileProposal(proposal);
  } catch (error) {
    expect(error).toBeInstanceOf(CompilerError);
    expect(error).toMatchObject({
      code: "COMPILER_SEMANTIC_VALIDATION_FAILED",
    });
    return error as CompilerError;
  }
  throw new Error("Expected semantic rejection.");
}

describe("field-aware ModelProposal semantic policy", () => {
  it("accepts negative raw-content discussion in explanatory rationale", async () => {
    const manifest = await buildCompilerInputManifest(workspaceRoot);
    const proposal = makeValidProposal(manifest);
    proposal.codeMappingRecommendations[0]!.rationale =
      "Do not capture raw prompts; use only the selected bounded identifier.";

    await expect(compileProposal(proposal)).resolves.toBeDefined();
  });

  it.each(["exclude", "excludes", "excluded", "excluding"])(
    "accepts %s as negative raw-content context",
    async (form) => {
      const manifest = await buildCompilerInputManifest(workspaceRoot);
      const proposal = makeValidProposal(manifest);
      proposal.assumptions[0] =
        form === "excluded"
          ? "Selected evidence has excluded raw prompts from retention."
          : form === "excluding"
            ? "Selected evidence is excluding raw prompts from retention."
            : `Selected evidence must ${form} raw prompts from retention.`;

      await expect(compileProposal(proposal)).resolves.toBeDefined();
    },
  );

  it("accepts raw prompt capture only as a canonical rejected alternative", async () => {
    const manifest = await buildCompilerInputManifest(workspaceRoot);
    const proposal = makeValidProposal(manifest);
    const alternative = proposal.rejectedAlternatives.find(
      (entry) => entry.alternativeId === "raw-user-prompt",
    );
    expect(alternative).toBeDefined();
    alternative!.description = "Raw prompt capture is explicitly rejected.";
    alternative!.rationale =
      "Reject retaining raw prompts because they are unnecessary evidence.";

    await expect(compileProposal(proposal)).resolves.toBeDefined();
  });

  it("rejects a raw-content design outside rejected context", async () => {
    const manifest = await buildCompilerInputManifest(workspaceRoot);
    const proposal = makeValidProposal(manifest);
    proposal.claimSpec.operationalInterpretation =
      "Capture raw prompts as canonical evidence.";

    const error = await semanticError(proposal);
    expect(error.semanticDiagnostics).toContainEqual(
      expect.objectContaining({
        ruleId: "PROHIBITED_DESIGN_IN_EXPLANATION",
        path: "/claimSpec/operationalInterpretation",
        fieldClass: "explanatory",
        category: "raw-content",
      }),
    );
  });

  it("rejects ambiguous raw-content wording", async () => {
    const manifest = await buildCompilerInputManifest(workspaceRoot);
    const proposal = makeValidProposal(manifest);
    proposal.assumptions[0] =
      "Raw prompts may be captured as evidence or excluded later.";

    const error = await semanticError(proposal);
    expect(error.semanticDiagnostics).toContainEqual(
      expect.objectContaining({
        ruleId: "PROHIBITED_DESIGN_IN_EXPLANATION",
        path: "/assumptions/0",
        fieldClass: "explanatory",
        category: "raw-content",
      }),
    );
  });

  it("rejects Q12 at its exact operative selection path", async () => {
    const manifest = await buildCompilerInputManifest(workspaceRoot);
    const proposal = makeValidProposal(manifest);
    proposal.recommendedProbeIds.push("Q12");

    const error = await semanticError(proposal);
    expect(error.semanticDiagnostics).toContainEqual({
      ruleId: "PROHIBITED_OPERATIVE_CANDIDATE",
      path: "/recommendedProbeIds/7",
      fieldClass: "operative",
      candidateId: "Q12",
      category: "negative-control",
    });
  });

  it("keeps negative explanatory wording non-operative", async () => {
    const manifest = await buildCompilerInputManifest(workspaceRoot);
    const proposal = makeValidProposal(manifest);
    proposal.assumptions[0] =
      "Selected evidence excludes raw prompts and the Q12 negative control.";
    proposal.recommendedProbeIds.push("Q12");

    const error = await semanticError(proposal);
    expect(error.semanticDiagnostics).toContainEqual({
      ruleId: "PROHIBITED_OPERATIVE_CANDIDATE",
      path: "/recommendedProbeIds/7",
      fieldClass: "operative",
      candidateId: "Q12",
      category: "negative-control",
    });
  });

  it("accepts the eligible recommendation subset", async () => {
    const manifest = await buildCompilerInputManifest(workspaceRoot);
    await expect(
      compileProposal(makeValidProposal(manifest)),
    ).resolves.toMatchObject({
      modelProposal: {
        recommendedProbeIds: expect.not.arrayContaining(["Q12"]),
      },
    });
  });

  it("prevents advisory-only R10 from entering PatchIntent", async () => {
    const manifest = await buildCompilerInputManifest(workspaceRoot);
    const proposal = makeValidProposal(manifest);
    proposal.recommendedPredicateIds.push("R10");
    proposal.patchIntent.predicateIds.push("R10");

    const error = await semanticError(proposal);
    expect(error.semanticDiagnostics).toContainEqual({
      ruleId: "ADVISORY_CANDIDATE_IN_PATCH_INTENT",
      path: "/patchIntent/predicateIds/5",
      fieldClass: "operative",
      candidateId: "R10",
      category: "advisory-only",
    });
  });

  it("rejects shell commands and executable source text in explanations", async () => {
    const manifest = await buildCompilerInputManifest(workspaceRoot);
    const proposal = makeValidProposal(manifest);
    proposal.limitations[0] =
      "Run npm install, then execute source code: ```ts export const x = () => 1```";

    const error = await semanticError(proposal);
    expect(error.semanticDiagnostics).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ category: "shell-command" }),
        expect.objectContaining({ category: "source-code" }),
      ]),
    );
  });

  it.each(["Read /home/user/secret.txt.", "Read ../../secrets.env."])(
    "rejects absolute and traversal paths: %s",
    async (value) => {
      const manifest = await buildCompilerInputManifest(workspaceRoot);
      const proposal = makeValidProposal(manifest);
      proposal.assumptions[0] = value;
      const error = await semanticError(proposal);
      expect(error.semanticDiagnostics).toContainEqual(
        expect.objectContaining({
          ruleId: "PATH_IN_EXPLANATION",
          path: "/assumptions/0",
        }),
      );
    },
  );

  it("never serializes offending text or credentials in diagnostics", async () => {
    const manifest = await buildCompilerInputManifest(workspaceRoot);
    const proposal = makeValidProposal(manifest);
    const credential = `${["s", "k"].join("")}-semantic-secret-123456789`;
    proposal.limitations[0] = `Authorization: Bearer ${credential}`;

    const error = await semanticError(proposal);
    const serialized = JSON.stringify(serializeCompilerError(error));
    expect(serialized).not.toContain(credential);
    expect(serialized).not.toContain("Authorization: Bearer");
    expect(error.semanticDiagnostics[0]).toMatchObject({
      path: "/limitations/0",
      valueDigest: expect.stringMatching(/^sha256:[0-9a-f]{64}$/u),
      valueLength: proposal.limitations[0]!.length,
    });
  });

  it("reports multiple semantic failures independently", async () => {
    const manifest = await buildCompilerInputManifest(workspaceRoot);
    const proposal = makeValidProposal(manifest);
    const credential = `${["s", "k"].join("")}-multiple-secret-123456`;
    proposal.limitations[0] = `Run npm install using Authorization: Bearer ${credential} at /tmp/tool.`;

    const error = await semanticError(proposal);
    expect(
      new Set(error.semanticDiagnostics.map((entry) => entry.ruleId)),
    ).toEqual(expect.objectContaining({ size: expect.any(Number) }));
    expect(error.semanticDiagnostics.length).toBeGreaterThanOrEqual(4);
  });

  it("structurally rejects a raw-content alternative ID in an operative selection", async () => {
    const manifest = await buildCompilerInputManifest(workspaceRoot);
    const proposal = clone(makeValidProposal(manifest)) as unknown as {
      recommendedProbeIds: string[];
    };
    proposal.recommendedProbeIds[0] = "raw-user-prompt";

    expect(modelProposalSchema.safeParse(proposal).success).toBe(false);
  });
});
