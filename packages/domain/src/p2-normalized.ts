import { z } from "zod";

import {
  baselineAttributeNames,
  baselineSpanNames,
  jsonPrimitiveSchema,
  telemetryStageContractIssues,
  workflowStages,
} from "./schemas.ts";
import { heroObligationIds } from "./scenario.ts";

const baselineAttributeSet = new Set<string>(baselineAttributeNames);

export const p2BaselineAttributesSchema = z
  .record(z.string(), jsonPrimitiveSchema)
  .superRefine((attributes, context) => {
    for (const key of Object.keys(attributes)) {
      if (!baselineAttributeSet.has(key)) {
        context.addIssue({
          code: "custom",
          message: "P2_BASELINE_ATTRIBUTE_NOT_ALLOWLISTED",
        });
      }
    }
  });

export const p2ParentSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("workflow-root") }).strict(),
  z
    .object({
      kind: z.literal("stage"),
      stage: z.enum(workflowStages),
      occurrence: z.number().int().positive(),
    })
    .strict(),
  z.object({ kind: z.literal("missing") }).strict(),
  z
    .object({
      kind: z.literal("external"),
      ordinal: z.number().int().nonnegative(),
    })
    .strict(),
  z
    .object({
      kind: z.literal("ambiguous"),
      candidateCount: z.number().int().positive(),
    })
    .strict(),
]);

export const p2NormalizedEventSchema = z
  .object({
    name: z.string().min(1),
    stage: z.enum(workflowStages),
    occurrence: z.number().int().positive(),
    relativeTimestamp: z.number().int().nonnegative(),
    traceGroup: z.number().int().nonnegative(),
    parent: p2ParentSchema,
    attributes: p2BaselineAttributesSchema,
    events: z.array(z.never()).max(0),
  })
  .strict();

export const p2NormalizationIssueCodes = [
  "DUPLICATE_IDENTITY",
  "PROFILE_MISMATCH",
  "UNEXPECTED_STAGE_COUNT",
  "MISSING_STAGE",
  "ORDERING_INVALID",
  "TOPOLOGY_INVALID",
] as const;

export const p2NormalizationIssueSchema = z
  .object({
    code: z.enum(p2NormalizationIssueCodes),
    stage: z.enum(workflowStages).optional(),
  })
  .strict();

export const p2NormalizationRules = [
  "validate-before-normalization",
  "retain-generic-baseline-allowlist-only",
  "remove-absolute-identifiers",
  "remove-absolute-time-origin",
  "retain-relative-timing",
  "retain-stage-order-count-name-status-and-topology",
  "preserve-ambiguous-duplicates",
] as const;

const p2NormalizationRulesSchema = z.tuple([
  z.literal("validate-before-normalization"),
  z.literal("retain-generic-baseline-allowlist-only"),
  z.literal("remove-absolute-identifiers"),
  z.literal("remove-absolute-time-origin"),
  z.literal("retain-relative-timing"),
  z.literal("retain-stage-order-count-name-status-and-topology"),
  z.literal("preserve-ambiguous-duplicates"),
]);

function structurallyComplete(
  events: readonly z.infer<typeof p2NormalizedEventSchema>[],
  issueCount: number,
): boolean {
  if (issueCount !== 0 || events.length !== workflowStages.length) return false;
  const traceGroups = new Set(events.map((event) => event.traceGroup));
  if (traceGroups.size !== 1) return false;
  for (const [index, event] of events.entries()) {
    const stage = workflowStages[index];
    if (
      stage === undefined ||
      event.stage !== stage ||
      event.name !== baselineSpanNames[stage] ||
      event.occurrence !== 1 ||
      (index > 0 &&
        event.relativeTimestamp <=
          (events[index - 1]?.relativeTimestamp ?? Number.MAX_SAFE_INTEGER))
    ) {
      return false;
    }
    const parentIsValid =
      stage === "tool"
        ? event.parent.kind === "stage" &&
          event.parent.stage === "executor" &&
          event.parent.occurrence === 1
        : event.parent.kind === "workflow-root";
    if (!parentIsValid) return false;
    if (
      telemetryStageContractIssues({
        profile: "baseline",
        stage,
        name: event.name,
        attributes: event.attributes,
        events: event.events,
      }).length !== 0
    ) {
      return false;
    }
  }
  return true;
}

export const p2NormalizedTraceSchema = z
  .object({
    schemaVersion: z.literal("tekmerion.p2-normalized-trace/1.0"),
    complete: z.boolean(),
    events: z.array(p2NormalizedEventSchema),
    issues: z.array(p2NormalizationIssueSchema),
    normalizationRules: p2NormalizationRulesSchema,
  })
  .strict()
  .superRefine((value, context) => {
    const expectedComplete = structurallyComplete(
      value.events,
      value.issues.length,
    );
    if (value.complete !== expectedComplete) {
      context.addIssue({
        code: "custom",
        message: "P2_NORMALIZED_COMPLETENESS_MISMATCH",
      });
    }
    if (
      value.normalizationRules.some(
        (rule, index) => rule !== p2NormalizationRules[index],
      )
    ) {
      context.addIssue({
        code: "custom",
        message: "P2_NORMALIZATION_RULES_MISMATCH",
      });
    }
  });

export type P2NormalizedTrace = z.infer<typeof p2NormalizedTraceSchema>;
export type P2NormalizationIssue = z.infer<typeof p2NormalizationIssueSchema>;

export const p2BaselineAssessmentSchema = z
  .object({
    schemaVersion: z.literal("tekmerion.p2-baseline-assessment/1.0"),
    heroVerdict: z.literal("UNKNOWN"),
    productStatus: z.literal("UNTESTABLE WITH CURRENT EVIDENCE"),
    reasonCode: z.literal("CLAIM_SPECIFIC_EVIDENCE_ABSENT"),
    missingObligationIds: z.tuple([
      z.literal("A01"),
      z.literal("A02"),
      z.literal("A03"),
      z.literal("A04"),
      z.literal("A05"),
      z.literal("A06"),
      z.literal("A07"),
    ]),
    semanticBaselineEquivalent: z.literal(true),
    recommendedProbeIds: z.array(z.never()).max(0),
  })
  .strict();

export type P2BaselineAssessment = z.infer<typeof p2BaselineAssessmentSchema>;

export const alreadyTestableAssessmentSchema = z
  .object({
    schemaVersion: z.literal("tekmerion.already-testable-assessment/1.0"),
    claimScope: z.literal("A04"),
    productStatus: z.literal("ALREADY TESTABLE"),
    observedVerdicts: z.tuple([z.literal("PASS"), z.literal("FAIL")]),
    recommendedProbeIds: z.array(z.never()).max(0),
  })
  .strict();

export type AlreadyTestableAssessment = z.infer<
  typeof alreadyTestableAssessmentSchema
>;

export const alreadyTestableFixtureSchema = z
  .object({
    schemaVersion: z.literal("tekmerion.already-testable-fixture/1.0"),
    fixtureId: z.literal("p1-selected-a04-control"),
    claimScope: z.literal("A04"),
    telemetryFiles: z.tuple([
      z.literal("fixtures/p1/selected-compliant.jsonl"),
      z.literal("fixtures/p1/selected-ff01.jsonl"),
    ]),
    expectedStatus: z.literal("ALREADY TESTABLE"),
  })
  .strict();

export type AlreadyTestableFixture = z.infer<
  typeof alreadyTestableFixtureSchema
>;

export const p2PublicPairResultSchema = z
  .object({
    pairOrdinal: z.number().int().min(1).max(12),
    baselineEquivalent: z.literal(true),
    heroVerdict: z.literal("UNKNOWN"),
    productStatus: z.literal("UNTESTABLE WITH CURRENT EVIDENCE"),
    reasonCode: z.literal("CLAIM_SPECIFIC_EVIDENCE_ABSENT"),
  })
  .strict();

export const p2PublicReportSchema = z
  .object({
    schemaVersion: z.literal("tekmerion.p2-baseline-report/1.0"),
    productStatus: z.literal("UNTESTABLE WITH CURRENT EVIDENCE"),
    pairCount: z.literal(12),
    executionCount: z.literal(24),
    pairs: z.array(p2PublicPairResultSchema).length(12),
    existingEvidenceControl: alreadyTestableAssessmentSchema,
  })
  .strict()
  .superRefine((value, context) => {
    if (value.pairs.some((pair, index) => pair.pairOrdinal !== index + 1)) {
      context.addIssue({
        code: "custom",
        message: "P2_PUBLIC_PAIR_ORDER_INVALID",
      });
    }
  });

export type P2PublicReport = z.infer<typeof p2PublicReportSchema>;

export const allHeroObligationIds = Object.freeze([...heroObligationIds]);
