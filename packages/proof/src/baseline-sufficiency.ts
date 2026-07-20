import {
  alreadyTestableAssessmentSchema,
  canonicalJson,
  p2BaselineAssessmentSchema,
  p2NormalizedTraceSchema,
  selectedAssessmentSchema,
  type AlreadyTestableAssessment,
  type P2BaselineAssessment,
  type P2NormalizedTrace,
} from "@tekmerion/domain";

function parseTrace(input: unknown): P2NormalizedTrace {
  const plain = JSON.parse(canonicalJson(input)) as unknown;
  return p2NormalizedTraceSchema.parse(plain);
}

export function assessP2BaselinePair(
  firstInput: unknown,
  secondInput: unknown,
): P2BaselineAssessment {
  const first = parseTrace(firstInput);
  const second = parseTrace(secondInput);
  if (
    !first.complete ||
    !second.complete ||
    canonicalJson(first) !== canonicalJson(second)
  ) {
    throw new Error("P2_BASELINE_PAIR_NOT_MATCHED");
  }
  return p2BaselineAssessmentSchema.parse({
    schemaVersion: "tekmerion.p2-baseline-assessment/1.0",
    heroVerdict: "UNKNOWN",
    productStatus: "UNTESTABLE WITH CURRENT EVIDENCE",
    reasonCode: "CLAIM_SPECIFIC_EVIDENCE_ABSENT",
    missingObligationIds: ["A01", "A02", "A03", "A04", "A05", "A06", "A07"],
    semanticBaselineEquivalent: true,
    recommendedProbeIds: [],
  });
}

export function assessAlreadyTestableControl(
  firstInput: unknown,
  secondInput: unknown,
): AlreadyTestableAssessment {
  const first = selectedAssessmentSchema.parse(firstInput);
  const second = selectedAssessmentSchema.parse(secondInput);
  if (
    first.a04.verdict !== "PASS" ||
    second.a04.verdict !== "FAIL" ||
    first.hero.verdict !== "UNKNOWN" ||
    second.hero.verdict !== "UNKNOWN"
  ) {
    throw new Error("EXISTING_EVIDENCE_CONTROL_NOT_TESTABLE");
  }
  return alreadyTestableAssessmentSchema.parse({
    schemaVersion: "tekmerion.already-testable-assessment/1.0",
    claimScope: "A04",
    productStatus: "ALREADY TESTABLE",
    observedVerdicts: ["PASS", "FAIL"],
    recommendedProbeIds: [],
  });
}
