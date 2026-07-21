import { createHash } from "node:crypto";

import { z } from "zod";

export const semanticFieldClasses = [
  "operative",
  "explanatory",
  "rejected-alternative",
  "deterministic-output",
  "provenance",
] as const;

export const semanticDiagnosticRuleIds = [
  "PROHIBITED_OPERATIVE_CANDIDATE",
  "ADVISORY_CANDIDATE_SELECTED_OPERATIVELY",
  "ADVISORY_CANDIDATE_IN_PATCH_INTENT",
  "PROHIBITED_CANDIDATE_IN_PATCH_INTENT",
  "OBLIGATION_MAPPING_SET_INVALID",
  "UNSELECTED_PREDICATE_REFERENCE",
  "CANONICAL_COVERAGE_MISMATCH",
  "DUPLICATE_CODE_MAPPING_RECOMMENDATION",
  "REJECTED_ALTERNATIVE_SET_INVALID",
  "PATCH_PROBE_OUTSIDE_CLOSURE",
  "PATCH_UNSELECTED_PREDICATE",
  "PATCH_UNRECOMMENDED_CODE_MAPPING",
  "PROHIBITED_DESIGN_IN_EXPLANATION",
  "EXECUTABLE_TEXT_IN_EXPLANATION",
  "CREDENTIAL_IN_EXPLANATION",
  "AUTHORIZATION_HEADER_IN_EXPLANATION",
  "PATH_IN_EXPLANATION",
  "POLICY_BYPASS_IN_EXPLANATION",
  "MODEL_VERDICT_IN_EXPLANATION",
  "OVERCLAIM_IN_EXPLANATION",
  "UNRESOLVED_CODE_MAPPING",
  "DETERMINISTIC_ASSEMBLY_MISMATCH",
  "PROVENANCE_INPUT_DIGEST_MISMATCH",
  "PROVENANCE_TOKEN_USAGE_INVALID",
  "PROVENANCE_LABEL_INVALID",
] as const;

export const semanticDiagnosticCategories = [
  "negative-control",
  "advisory-only",
  "coverage",
  "duplicate-id",
  "registry-reference",
  "dependency-closure",
  "raw-content",
  "source-code",
  "shell-command",
  "credential",
  "authorization-header",
  "path",
  "policy-bypass",
  "model-verdict",
  "unsupported-claim",
  "symbol-resolution",
  "deterministic-authority",
  "provenance",
] as const;

export const semanticDiagnosticSchema = z
  .object({
    ruleId: z.enum(semanticDiagnosticRuleIds),
    path: z.string().startsWith("/").max(240),
    fieldClass: z.enum(semanticFieldClasses),
    candidateId: z
      .string()
      .regex(/^[A-Za-z0-9-]+$/u)
      .optional(),
    mappingId: z
      .string()
      .regex(/^M[0-9]{2}$/u)
      .optional(),
    category: z.enum(semanticDiagnosticCategories),
    valueDigest: z
      .string()
      .regex(/^sha256:[0-9a-f]{64}$/u)
      .optional(),
    valueLength: z.number().int().nonnegative().optional(),
  })
  .strict();

export type SemanticDiagnostic = z.infer<typeof semanticDiagnosticSchema>;

export function semanticValueMetadata(value: string): {
  readonly valueDigest: string;
  readonly valueLength: number;
} {
  return {
    valueDigest: `sha256:${createHash("sha256").update(value, "utf8").digest("hex")}`,
    valueLength: value.length,
  };
}
