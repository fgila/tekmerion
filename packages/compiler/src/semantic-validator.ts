import { createHash } from "node:crypto";

import { canonicalJson } from "@tekmerion/domain";

import { assembleClaimCompilerCandidate } from "./assembler.ts";
import {
  claimCompilerCandidateSchema,
  claimCompilerOutputSchema,
  type ClaimCompilerCandidate,
  type ClaimCompilerOutput,
  type CompilerInputManifest,
} from "./contracts.ts";
import { CompilerError } from "./errors.ts";
import { OPENAI_MODEL } from "./registry.ts";
import { type SemanticDiagnostic } from "./semantic-diagnostics.ts";

function validateProvenance(
  output: ClaimCompilerOutput,
  manifest: CompilerInputManifest,
  diagnostics: SemanticDiagnostic[],
): void {
  const provenance = output.provenance;
  if (provenance.inputManifestDigest !== manifest.inputManifestDigest) {
    diagnostics.push({
      ruleId: "PROVENANCE_INPUT_DIGEST_MISMATCH",
      path: "/provenance/inputManifestDigest",
      fieldClass: "provenance",
      category: "provenance",
    });
  }
  if (
    provenance.tokenUsage.totalTokens <
    provenance.tokenUsage.inputTokens + provenance.tokenUsage.outputTokens
  ) {
    diagnostics.push({
      ruleId: "PROVENANCE_TOKEN_USAGE_INVALID",
      path: "/provenance/tokenUsage/totalTokens",
      fieldClass: "provenance",
      category: "provenance",
    });
  }
  if (provenance.mode === "synthetic-test") {
    if (
      provenance.requestedModel !== "synthetic-test" ||
      provenance.returnedModel !== "synthetic-test" ||
      provenance.reviewStatus !== "not-applicable" ||
      !provenance.responseId.startsWith("synthetic:")
    ) {
      diagnostics.push({
        ruleId: "PROVENANCE_LABEL_INVALID",
        path: "/provenance",
        fieldClass: "provenance",
        category: "provenance",
      });
    }
  } else {
    if (
      provenance.requestedModel !== OPENAI_MODEL ||
      !/^gpt-5\.6(?:-|$)/u.test(provenance.returnedModel)
    ) {
      diagnostics.push({
        ruleId: "PROVENANCE_LABEL_INVALID",
        path: "/provenance/returnedModel",
        fieldClass: "provenance",
        category: "provenance",
      });
    }
    if (
      provenance.mode === "live-candidate" &&
      provenance.reviewStatus !== "pending-human-review"
    ) {
      diagnostics.push({
        ruleId: "PROVENANCE_LABEL_INVALID",
        path: "/provenance/reviewStatus",
        fieldClass: "provenance",
        category: "provenance",
      });
    }
    if (
      provenance.mode === "recorded-reviewed" &&
      provenance.reviewStatus !== "human-reviewed"
    ) {
      diagnostics.push({
        ruleId: "PROVENANCE_LABEL_INVALID",
        path: "/provenance/reviewStatus",
        fieldClass: "provenance",
        category: "provenance",
      });
    }
  }
}

export function computeOutputSemanticDigest(
  candidateInput: ClaimCompilerCandidate,
): string {
  const candidate = claimCompilerCandidateSchema.parse(candidateInput);
  const digest = createHash("sha256")
    .update(canonicalJson(candidate), "utf8")
    .digest("hex");
  return `sha256:${digest}`;
}

export function validateClaimCompilerOutput(
  outputInput: unknown,
  manifest: CompilerInputManifest,
): ClaimCompilerOutput {
  const parsed = claimCompilerOutputSchema.safeParse(outputInput);
  if (!parsed.success) {
    throw new CompilerError({
      code: "COMPILER_OUTPUT_INVALID",
      message: "ClaimCompilerOutput failed strict schema validation.",
      recoveryAction:
        "Reject the generated output and inspect the deterministic assembler.",
      details: parsed.error.issues.map(
        (issue) => `${issue.path.join(".")}: ${issue.code}`,
      ),
    });
  }

  const output = parsed.data;
  const { provenance, ...candidate } = output;
  const expectedDigest = computeOutputSemanticDigest(candidate);
  if (provenance.outputSemanticDigest !== expectedDigest) {
    throw new CompilerError({
      code: "OUTPUT_SEMANTIC_DIGEST_MISMATCH",
      message:
        "ClaimCompilerOutput semantic digest does not match its candidate body.",
      recoveryAction:
        "Reject the artifact and regenerate it through the compiler.",
    });
  }

  const expectedCandidate = assembleClaimCompilerCandidate({
    proposal: output.modelProposal,
    manifest,
  });
  const diagnostics: SemanticDiagnostic[] = [];
  if (canonicalJson(candidate) !== canonicalJson(expectedCandidate)) {
    diagnostics.push({
      ruleId: "DETERMINISTIC_ASSEMBLY_MISMATCH",
      path: "/",
      fieldClass: "deterministic-output",
      category: "deterministic-authority",
    });
  }
  validateProvenance(output, manifest, diagnostics);
  if (diagnostics.length > 0) {
    throw new CompilerError({
      code: "COMPILER_SEMANTIC_VALIDATION_FAILED",
      message: "ClaimCompilerOutput violates local semantic policy.",
      recoveryAction:
        "Reject the artifact; only structural proposal errors receive one retry.",
      semanticDiagnostics: diagnostics,
    });
  }
  return output;
}
