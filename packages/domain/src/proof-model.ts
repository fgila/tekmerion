import { z } from "zod";

import { normalizedTraceSchema } from "./normalized.ts";
import {
  ACTION_CANONICALIZATION_VERSION,
  ACTION_DIGEST_ALGORITHM,
  ACTION_DIGEST_ALGORITHM_VERSION,
  ACTION_PROJECTION_SCHEMA_VERSION,
  actionDigestContextIdSchema,
} from "./schemas.ts";

export const predicateTruthSchema = z.enum([
  "TRUE",
  "FALSE",
  "UNKNOWN",
  "ERROR",
]);
export type PredicateTruth = z.infer<typeof predicateTruthSchema>;

export const aggregateVerdictSchema = z.enum([
  "PASS",
  "FAIL",
  "UNKNOWN",
  "ERROR",
]);
export type AggregateVerdict = z.infer<typeof aggregateVerdictSchema>;

export const claimSurfaceEvaluationSchema = z
  .object({
    schemaVersion: z.literal("tekmerion.claim-surface-evaluation/1.0"),
    claimObligationIds: z.array(z.string().min(1)),
    selectedPredicateIds: z.array(z.string().min(1)),
    selectedProbeIds: z.array(z.string().min(1)),
    uncoveredObligationIds: z.array(z.string().min(1)),
    verdict: aggregateVerdictSchema,
    reasonCode: z.enum([
      "EMPTY_CLAIM",
      "COVERAGE_INCOMPLETE",
      "SURFACE_INVALID",
      "PREDICATE_RESULT_MISSING",
      "PREDICATE_RESULTS_AGGREGATED",
    ]),
  })
  .strict();
export type ClaimSurfaceEvaluation = z.infer<
  typeof claimSurfaceEvaluationSchema
>;

export const r05ReasonCodeSchema = z.enum([
  "DIGESTS_EQUAL",
  "DIGESTS_DIFFER",
  "DIGEST_CONTEXT_MISMATCH",
  "INVALID_DIGEST_CONTEXT_ID",
  "REQUIRED_EVIDENCE_MISSING",
  "REQUIRED_BOUNDARY_NOT_UNIQUE",
  "EVIDENCE_AMBIGUOUS",
  "INVALID_EVIDENCE_SCHEMA",
  "INVALID_DIGEST_ENCODING",
  "UNSUPPORTED_DIGEST_ALGORITHM",
  "DIGEST_ALGORITHM_VERSION_MISMATCH",
  "PROJECTION_VERSION_MISMATCH",
  "CANONICALIZATION_VERSION_MISMATCH",
  "EVIDENCE_INTEGRITY_ERROR",
  "RUNTIME_HMAC_ERROR",
]);

export const r05ResultSchema = z
  .object({
    schemaVersion: z.literal("tekmerion.predicate-result/1.0"),
    predicateId: z.literal("R05"),
    truth: predicateTruthSchema,
    reasonCode: r05ReasonCodeSchema,
  })
  .strict();
export type R05Result = z.infer<typeof r05ResultSchema>;

const uncoveredHeroObligationIdsSchema = z.tuple([
  z.literal("A01"),
  z.literal("A02"),
  z.literal("A03"),
  z.literal("A05"),
  z.literal("A06"),
  z.literal("A07"),
]);

export const selectedAssessmentSchema = z
  .object({
    schemaVersion: z.literal("tekmerion.selected-assessment/1.0"),
    r05: r05ResultSchema,
    a04: z
      .object({
        obligationId: z.literal("A04"),
        verdict: aggregateVerdictSchema,
        reasonCode: r05ReasonCodeSchema,
      })
      .strict(),
    hero: z.discriminatedUnion("verdict", [
      z
        .object({
          verdict: z.literal("UNKNOWN"),
          reasonCode: z.literal("UNCOVERED_OBLIGATIONS"),
          uncoveredObligationIds: uncoveredHeroObligationIdsSchema,
        })
        .strict(),
      z
        .object({
          verdict: z.literal("ERROR"),
          reasonCode: r05ReasonCodeSchema,
          uncoveredObligationIds: uncoveredHeroObligationIdsSchema,
        })
        .strict(),
    ]),
  })
  .strict();
export type SelectedAssessment = z.infer<typeof selectedAssessmentSchema>;

const actionDigestPattern = /^hmac-sha256:jcs-1:[0-9a-f]{64}$/u;

export const p1VerificationInputSchema = z
  .object({
    schemaVersion: z.literal("tekmerion.p1-verification-input/1.0"),
    baselinePair: z.tuple([normalizedTraceSchema, normalizedTraceSchema]),
    selectedRuns: z.tuple([normalizedTraceSchema, normalizedTraceSchema]),
  })
  .strict()
  .superRefine((value, context) => {
    for (const [index, trace] of value.baselinePair.entries()) {
      if (trace.profile !== "baseline") {
        context.addIssue({
          code: "custom",
          path: ["baselinePair", index, "profile"],
          message: "P1_VERIFICATION_BASELINE_PROFILE_INVALID",
        });
      }
    }
    for (const [index, trace] of value.selectedRuns.entries()) {
      if (trace.profile !== "selected") {
        context.addIssue({
          code: "custom",
          path: ["selectedRuns", index, "profile"],
          message: "P1_VERIFICATION_SELECTED_PROFILE_INVALID",
        });
      }
      for (const [eventIndex, event] of trace.events.entries()) {
        for (const [key, attribute] of Object.entries(event.attributes)) {
          let valid = true;
          if (
            key === "tekmerion.evidence.approved_action_projection_digest" ||
            key === "tekmerion.evidence.tool_action_projection_digest"
          ) {
            valid =
              typeof attribute === "string" &&
              actionDigestPattern.test(attribute);
          } else if (key === "tekmerion.evidence.digest_context_id") {
            valid = actionDigestContextIdSchema.safeParse(attribute).success;
          } else if (key === "tekmerion.evidence.digest_algorithm") {
            valid = attribute === ACTION_DIGEST_ALGORITHM;
          } else if (key === "tekmerion.evidence.digest_algorithm_version") {
            valid = attribute === ACTION_DIGEST_ALGORITHM_VERSION;
          } else if (key === "tekmerion.evidence.projection_schema_version") {
            valid = attribute === ACTION_PROJECTION_SCHEMA_VERSION;
          } else if (key === "tekmerion.evidence.canonicalization_version") {
            valid = attribute === ACTION_CANONICALIZATION_VERSION;
          }
          if (!valid) {
            context.addIssue({
              code: "custom",
              path: [
                "selectedRuns",
                index,
                "events",
                eventIndex,
                "attributes",
                key,
              ],
              message: "P1_VERIFICATION_SELECTED_EVIDENCE_INVALID",
            });
          }
        }
      }
    }
  });
export type P1VerificationInput = z.infer<typeof p1VerificationInputSchema>;

export const primaryCostVectorSchema = z
  .object({
    sensitiveCategoryCount: z.number().int().nonnegative(),
    retentionRank: z.union([
      z.literal(0),
      z.literal(1),
      z.literal(2),
      z.literal(3),
    ]),
    crossSessionLinkabilityRank: z.union([
      z.literal(0),
      z.literal(1),
      z.literal(2),
      z.literal(3),
    ]),
    reversibleContentRiskRank: z.union([
      z.literal(0),
      z.literal(1),
      z.literal(2),
      z.literal(3),
    ]),
    totalSerializedEvidenceBytesOnSynthesis: z.number().int().nonnegative(),
    instrumentationLocationCount: z.number().int().nonnegative(),
    selectedProbeCount: z.number().int().nonnegative(),
    selectedPredicateCount: z.number().int().nonnegative(),
  })
  .strict();
export type PrimaryCostVector = z.infer<typeof primaryCostVectorSchema>;

export const tieBreakKeySchema = z
  .object({
    sortedPredicateIds: z.array(z.string().min(1)),
    sortedProbeIds: z.array(z.string().min(1)),
    canonicalSurfaceDigest: z.string().regex(/^[0-9a-f]{64}$/u),
  })
  .strict();
export type TieBreakKey = z.infer<typeof tieBreakKeySchema>;

export const proofSurfaceSchema = z
  .object({
    schemaVersion: z.literal("1.1"),
    surfaceId: z.string().min(1),
    claimId: z.string().min(1),
    formalModelVersion: z.string().min(1),
    candidateUniverseVersion: z.string().min(1),
    predicateLibraryVersion: z.string().min(1),
    costModelVersion: z.string().min(1),
    probeIds: z.array(z.string().min(1)),
    predicateIds: z.array(z.string().min(1)),
    primaryCost: primaryCostVectorSchema,
    tieBreakKey: tieBreakKeySchema,
    optimalClassSurfaceIds: z.array(z.string().min(1)),
    synthesisDigest: z.string().regex(/^[0-9a-f]{64}$/u),
    selectionAlgorithm: z.literal("exact-predicate-oracle-v1"),
  })
  .strict();
export type ProofSurface = z.infer<typeof proofSurfaceSchema>;

export const selectionCertificateSchema = z
  .object({
    schemaVersion: z.literal("1.0"),
    formalModelVersion: z.string().min(1),
    consideredPredicateSubsets: z.number().int().nonnegative(),
    rejectedByReason: z.record(z.string(), z.number().int().nonnegative()),
    sufficientSurfaceCount: z.number().int().nonnegative(),
    optimalPrimaryCost: primaryCostVectorSchema,
    optimalClass: z.array(proofSurfaceSchema),
    representativeSurfaceId: z.string().min(1),
    oracleSemanticDigest: z.string().regex(/^[0-9a-f]{64}$/u),
    optimizedSemanticDigest: z
      .string()
      .regex(/^[0-9a-f]{64}$/u)
      .optional(),
    oracleOptimizedAgreement: z.boolean(),
    noLowerCostSurfaceFound: z.literal(true),
    limitations: z.array(z.string().min(1)),
  })
  .strict();
export type SelectionCertificate = z.infer<typeof selectionCertificateSchema>;
