import {
  baselineAssessmentSchema,
  canonicalJson,
  normalizedTraceSchema,
  type BaselineAssessment,
  type NormalizedTrace,
} from "@tekmerion/domain";

function parseNormalizedTrace(input: unknown): NormalizedTrace {
  // Canonicalization rejects proxies/accessors and produces plain JSON data
  // before Zod reads any verifier input properties.
  const plainInput = JSON.parse(canonicalJson(input)) as unknown;
  return normalizedTraceSchema.parse(plainInput);
}

function semanticTrace(trace: NormalizedTrace): string {
  return canonicalJson(normalizedTraceSchema.parse(trace));
}

export function assessBaselinePair(
  leftInput: unknown,
  rightInput: unknown,
): BaselineAssessment {
  const left = parseNormalizedTrace(leftInput);
  const right = parseNormalizedTrace(rightInput);
  const semanticBaselineEquivalent =
    left.complete &&
    right.complete &&
    semanticTrace(left) === semanticTrace(right);

  return baselineAssessmentSchema.parse({
    schemaVersion: "tekmerion.baseline-assessment/1.0",
    a04: {
      obligationId: "A04",
      verdict: "UNKNOWN",
      reasonCode: "MISSING_ACTION_EQUIVALENCE_EVIDENCE",
    },
    heroVerdict: "UNKNOWN",
    productStatus: "UNTESTABLE WITH CURRENT EVIDENCE",
    semanticBaselineEquivalent,
  });
}
