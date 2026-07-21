import { z } from "zod";

import {
  CLAIM_COMPILER_OUTPUT_SCHEMA_VERSION,
  CLAIM_ID,
  COMPILER_INPUT_SCHEMA_VERSION,
  COMPILER_PROVENANCE_SCHEMA_VERSION,
  FORMAL_MODEL_VERSION,
  HERO_GUARANTEE,
  MAX_COMPILER_MAPPINGS,
  MAX_COMPILER_PREDICATES,
  MAX_COMPILER_PROBES,
  MODEL_PROPOSAL_SCHEMA_VERSION,
  OPENAI_MODEL,
  REJECTED_PROPOSAL_SCHEMA_VERSION,
  PROMPT_TEMPLATE_VERSION,
  SYMBOL_INDEX_SCHEMA_VERSION,
  codeMappingIds,
  obligationIds,
  predicateIds,
  probeIds,
  requiredRejectedAlternativeIds,
  supportedEvaluatorIds,
  testIntentIds,
} from "./registry.ts";
import { semanticDiagnosticSchema } from "./semantic-diagnostics.ts";

const boundedText = (maximum = 600) => z.string().min(1).max(maximum);
const uniqueBoundedTextArray = (maximumItems: number, maximumText = 240) =>
  z.array(boundedText(maximumText)).max(maximumItems);

export const semanticDigestSchema = z.string().regex(/^sha256:[0-9a-f]{64}$/u);
export const obligationIdSchema = z.enum(obligationIds);
export const probeIdSchema = z.enum(probeIds);
export const predicateIdSchema = z.enum(predicateIds);
export const supportedEvaluatorIdSchema = z.enum(supportedEvaluatorIds);
export const codeMappingIdSchema = z.enum(codeMappingIds);
export const testIntentIdSchema = z.enum(testIntentIds);

export const symbolIndexEntrySchema = z
  .object({
    stableSymbolId: z.string().regex(/^SYM-[A-Z0-9-]+$/u),
    path: boundedText(180),
    exportedSymbol: z.string().regex(/^[A-Za-z_$][A-Za-z0-9_$]*$/u),
    excerptId: z.string().regex(/^EX-[a-z0-9-]+$/u),
    semanticPurpose: boundedText(300),
  })
  .strict();

export const sourceExcerptSchema = z
  .object({
    excerptId: z.string().regex(/^EX-[a-z0-9-]+$/u),
    path: boundedText(180),
    exportedSymbol: z.string().regex(/^[A-Za-z_$][A-Za-z0-9_$]*$/u),
    trust: z.literal("untrusted-quoted-repository-data"),
    lines: z
      .array(
        z
          .object({
            number: z.number().int().positive(),
            text: z.string().max(500),
          })
          .strict(),
      )
      .min(1)
      .max(16),
  })
  .strict();

export const compilerInputManifestSchema = z
  .object({
    schemaVersion: z.literal(COMPILER_INPUT_SCHEMA_VERSION),
    promptTemplateVersion: z.literal(PROMPT_TEMPLATE_VERSION),
    guarantee: z.literal(HERO_GUARANTEE),
    obligationRegistry: z
      .array(
        z
          .object({
            obligationId: obligationIdSchema,
            name: boundedText(80),
            description: boundedText(300),
          })
          .strict(),
      )
      .length(obligationIds.length),
    candidateRegistry: z
      .object({
        probes: z
          .array(
            z
              .object({
                probeId: probeIdSchema,
                name: boundedText(100),
                obligationIds: z.array(obligationIdSchema).max(3),
              })
              .strict(),
          )
          .length(probeIds.length),
        predicates: z
          .array(
            z
              .object({
                predicateId: predicateIdSchema,
                name: boundedText(100),
                evaluatorId: supportedEvaluatorIdSchema,
                requiredProbeIds: z.array(probeIdSchema).min(1).max(3),
                obligationIds: z.array(obligationIdSchema).max(3),
              })
              .strict(),
          )
          .length(predicateIds.length),
      })
      .strict(),
    baselineTelemetryFieldNames: z
      .array(z.string().regex(/^tekmerion\.[a-z0-9_.]+$/u))
      .min(1)
      .max(12),
    evidenceConstraints: z
      .object({
        prohibitedRetainedContent: z
          .array(
            z.enum([
              "raw-user-prompts",
              "raw-action-manifests",
              "credentials-and-secrets",
              "held-out-content",
              "ground-truth-control-fields",
            ]),
          )
          .length(5),
        allowedEvidenceForms: z
          .array(
            z.enum([
              "bounded-identifiers",
              "session-scoped-keyed-digests",
              "virtual-clock-metadata",
              "bounded-consumption-metadata",
              "trace-lineage-distractor",
            ]),
          )
          .length(5),
        maximumProbeCandidates: z.literal(MAX_COMPILER_PROBES),
        maximumPredicateCandidates: z.literal(MAX_COMPILER_PREDICATES),
      })
      .strict(),
    pathPolicy: z
      .object({
        allowedSourcePaths: z.array(boundedText(180)).min(1).max(20),
        prohibitedPathFamilies: z.array(boundedText(100)).min(1).max(20),
      })
      .strict(),
    symbolIndex: z
      .object({
        schemaVersion: z.literal(SYMBOL_INDEX_SCHEMA_VERSION),
        entries: z.array(symbolIndexEntrySchema).min(1).max(20),
      })
      .strict(),
    sourceExcerpts: z.array(sourceExcerptSchema).min(1).max(20),
    schemaVersions: z
      .object({
        formalModel: z.literal(FORMAL_MODEL_VERSION),
        actionManifest: z.literal("1.0"),
        telemetry: z.literal("1.0"),
        compilerInput: z.literal(COMPILER_INPUT_SCHEMA_VERSION),
        compilerOutput: z.literal(CLAIM_COMPILER_OUTPUT_SCHEMA_VERSION),
      })
      .strict(),
    inputManifestDigest: semanticDigestSchema,
  })
  .strict();

export type CompilerInputManifest = z.infer<typeof compilerInputManifestSchema>;
export type SymbolIndexEntry = z.infer<typeof symbolIndexEntrySchema>;
export type SourceExcerpt = z.infer<typeof sourceExcerptSchema>;

export const modelClaimSpecProposalSchema = z
  .object({
    operationalInterpretation: boundedText(1_200),
    boundedAssumptions: uniqueBoundedTextArray(12, 300).min(1),
    explicitLimitations: uniqueBoundedTextArray(12, 300).min(1),
  })
  .strict();

export const claimSpecProposalSchema = z
  .object({
    claimId: z.literal(CLAIM_ID),
    originalGuarantee: z.literal(HERO_GUARANTEE),
    operationalInterpretation: boundedText(1_200),
    obligationIds: z.array(obligationIdSchema).length(obligationIds.length),
    boundedAssumptions: uniqueBoundedTextArray(12, 300).min(1),
    explicitLimitations: uniqueBoundedTextArray(12, 300).min(1),
  })
  .strict();

export const obligationMappingSchema = z
  .object({
    obligationId: obligationIdSchema,
    predicateIds: z.array(predicateIdSchema).min(1).max(4),
    rationale: boundedText(500),
  })
  .strict();

export const candidateProbeSchema = z
  .object({
    probeId: probeIdSchema,
    obligationIds: z.array(obligationIdSchema).max(3),
    semanticPurpose: boundedText(500),
    captureBoundary: z.enum([
      "approval",
      "executor",
      "tool",
      "state-read",
      "replay-ledger",
      "telemetry",
    ]),
    dataCategory: z.enum([
      "bounded-identifier",
      "session-nonce",
      "keyed-digest",
      "virtual-time",
      "bounded-counter",
      "trace-lineage",
    ]),
    retentionCategory: z.enum(["ephemeral", "run-local", "project-local"]),
    linkabilityCategory: z.enum(["none", "same-run", "same-session"]),
    dependencySymbols: z
      .array(z.string().regex(/^SYM-[A-Z0-9-]+$/u))
      .min(1)
      .max(6),
    codeMappingIds: z
      .array(z.string().regex(/^M[0-9]{2}$/u))
      .min(1)
      .max(6),
    rationale: boundedText(500),
  })
  .strict();

export const candidatePredicateSchema = z
  .object({
    predicateId: predicateIdSchema,
    obligationIds: z.array(obligationIdSchema).max(3),
    evaluatorId: supportedEvaluatorIdSchema,
    requiredProbeIds: z.array(probeIdSchema).min(1).max(3),
    deterministicSemantics: boundedText(700),
    missingEvidenceBehavior: z.literal("UNKNOWN"),
    mismatchBehavior: z.literal("FALSE"),
    errorBehavior: z.literal("ERROR"),
    codeMappingIds: z
      .array(z.string().regex(/^M[0-9]{2}$/u))
      .min(1)
      .max(6),
  })
  .strict();

export const codeMappingSchema = z
  .object({
    mappingId: z.string().regex(/^M[0-9]{2}$/u),
    path: boundedText(180),
    symbol: z.string().regex(/^[A-Za-z_$][A-Za-z0-9_$]*$/u),
    semanticRole: boundedText(400),
    excerptId: z.string().regex(/^EX-[a-z0-9-]+$/u),
    intendedInstrumentationBoundary: z.enum([
      "approval-identity",
      "approval-scope",
      "executor-action",
      "tool-invocation",
      "state-projection",
      "freshness",
      "single-use",
      "telemetry-emission",
      "predicate-registry",
      "verdict-aggregation",
    ]),
  })
  .strict();

export const rejectedAlternativeSchema = z
  .object({
    alternativeId: z.enum(requiredRejectedAlternativeIds),
    description: boundedText(300),
    rationaleCategories: z
      .array(z.enum(["privacy", "storage", "linkability", "insufficiency"]))
      .min(1)
      .max(4),
    rationale: boundedText(500),
  })
  .strict();

function uniqueIdArray<T extends z.ZodType>(schema: T, maximumItems: number) {
  return z
    .array(schema)
    .min(1)
    .max(maximumItems)
    .superRefine((values, context) => {
      const seen = new Set<unknown>();
      for (const [index, value] of values.entries()) {
        if (seen.has(value)) {
          context.addIssue({
            code: "custom",
            path: [index],
            message: "Duplicate IDs are not allowed.",
          });
        }
        seen.add(value);
      }
    });
}

export const modelObligationMappingSchema = z
  .object({
    obligationId: obligationIdSchema,
    recommendedPredicateIds: uniqueIdArray(predicateIdSchema, 4),
    rationale: boundedText(500),
  })
  .strict();

export const codeMappingRecommendationSchema = z
  .object({
    codeMappingId: codeMappingIdSchema,
    rationale: boundedText(500),
  })
  .strict();

export const modelPatchIntentSchema = z
  .object({
    codeMappingIds: uniqueIdArray(codeMappingIdSchema, MAX_COMPILER_MAPPINGS),
    probeIds: uniqueIdArray(probeIdSchema, MAX_COMPILER_PROBES),
    predicateIds: uniqueIdArray(predicateIdSchema, MAX_COMPILER_PREDICATES),
    testIntentIds: uniqueIdArray(testIntentIdSchema, testIntentIds.length),
  })
  .strict();

export const modelProposalSchema = z
  .object({
    schemaVersion: z.literal(MODEL_PROPOSAL_SCHEMA_VERSION),
    promptTemplateVersion: z.literal(PROMPT_TEMPLATE_VERSION),
    claimSpec: modelClaimSpecProposalSchema,
    obligationMappings: z
      .array(modelObligationMappingSchema)
      .length(obligationIds.length),
    recommendedProbeIds: uniqueIdArray(probeIdSchema, MAX_COMPILER_PROBES),
    recommendedPredicateIds: uniqueIdArray(
      predicateIdSchema,
      MAX_COMPILER_PREDICATES,
    ),
    codeMappingRecommendations: z
      .array(codeMappingRecommendationSchema)
      .min(1)
      .max(MAX_COMPILER_MAPPINGS),
    rejectedAlternatives: z
      .array(rejectedAlternativeSchema)
      .length(requiredRejectedAlternativeIds.length),
    patchIntent: modelPatchIntentSchema,
    assumptions: uniqueBoundedTextArray(12, 300).min(1),
    limitations: uniqueBoundedTextArray(12, 300).min(1),
  })
  .strict();

export type ModelProposal = z.infer<typeof modelProposalSchema>;

export const patchIntentSchema = z
  .object({
    allowedPaths: z.array(boundedText(180)).min(1).max(10),
    targetSymbols: z
      .array(z.string().regex(/^SYM-[A-Z0-9-]+$/u))
      .min(1)
      .max(20),
    proposedProbeIds: z.array(probeIdSchema).min(1).max(MAX_COMPILER_PROBES),
    proposedPredicateIds: z
      .array(predicateIdSchema)
      .min(1)
      .max(MAX_COMPILER_PREDICATES),
    requiredFutureTests: uniqueBoundedTextArray(20, 300).min(1),
    prohibitedModifications: uniqueBoundedTextArray(20, 120).min(1),
  })
  .strict();

export const claimCompilerCandidateSchema = z
  .object({
    schemaVersion: z.literal(CLAIM_COMPILER_OUTPUT_SCHEMA_VERSION),
    promptTemplateVersion: z.literal(PROMPT_TEMPLATE_VERSION),
    modelProposal: modelProposalSchema,
    claimSpec: claimSpecProposalSchema,
    obligationMappings: z
      .array(obligationMappingSchema)
      .length(obligationIds.length),
    candidateProbes: z
      .array(candidateProbeSchema)
      .min(1)
      .max(MAX_COMPILER_PROBES),
    candidatePredicates: z
      .array(candidatePredicateSchema)
      .min(1)
      .max(MAX_COMPILER_PREDICATES),
    codeMappings: z.array(codeMappingSchema).min(1).max(MAX_COMPILER_MAPPINGS),
    rejectedAlternatives: z
      .array(rejectedAlternativeSchema)
      .length(requiredRejectedAlternativeIds.length),
    patchIntent: patchIntentSchema,
    assumptions: uniqueBoundedTextArray(12, 300).min(1),
    limitations: uniqueBoundedTextArray(12, 300).min(1),
  })
  .strict();

export type ClaimCompilerCandidate = z.infer<
  typeof claimCompilerCandidateSchema
>;

export const compilerProvenanceSchema = z
  .object({
    schemaVersion: z.literal(COMPILER_PROVENANCE_SCHEMA_VERSION),
    requestedModel: z.union([
      z.literal(OPENAI_MODEL),
      z.literal("synthetic-test"),
    ]),
    returnedModel: boundedText(120),
    responseId: boundedText(160),
    timestamp: z.string().datetime({ offset: true }),
    tokenUsage: z
      .object({
        inputTokens: z.number().int().nonnegative(),
        outputTokens: z.number().int().nonnegative(),
        reasoningTokens: z.number().int().nonnegative(),
        totalTokens: z.number().int().nonnegative(),
      })
      .strict(),
    inputManifestDigest: semanticDigestSchema,
    outputSemanticDigest: semanticDigestSchema,
    outputSchemaVersion: z.literal(CLAIM_COMPILER_OUTPUT_SCHEMA_VERSION),
    promptTemplateVersion: z.literal(PROMPT_TEMPLATE_VERSION),
    mode: z.enum(["synthetic-test", "live-candidate", "recorded-reviewed"]),
    retryCount: z.union([z.literal(0), z.literal(1)]),
    reviewStatus: z.enum([
      "not-applicable",
      "pending-human-review",
      "human-reviewed",
    ]),
  })
  .strict();

export const claimCompilerOutputSchema = claimCompilerCandidateSchema
  .extend({ provenance: compilerProvenanceSchema })
  .strict();

export type CompilerProvenance = z.infer<typeof compilerProvenanceSchema>;
export type ClaimCompilerOutput = z.infer<typeof claimCompilerOutputSchema>;

export const compilerTransportProvenanceSchema = compilerProvenanceSchema
  .omit({ outputSemanticDigest: true })
  .strict();
export type CompilerTransportProvenance = z.infer<
  typeof compilerTransportProvenanceSchema
>;

export const rejectedProposalArtifactSchema = z
  .object({
    schemaVersion: z.literal(REJECTED_PROPOSAL_SCHEMA_VERSION),
    proposal: modelProposalSchema.optional(),
    requestedModel: z.literal(OPENAI_MODEL),
    returnedModel: boundedText(120),
    responseId: boundedText(160),
    timestamp: z.string().datetime({ offset: true }),
    tokenUsage: z
      .object({
        inputTokens: z.number().int().nonnegative(),
        outputTokens: z.number().int().nonnegative(),
        reasoningTokens: z.number().int().nonnegative(),
        totalTokens: z.number().int().nonnegative(),
      })
      .strict(),
    inputManifestDigest: semanticDigestSchema,
    proposalSemanticDigest: semanticDigestSchema,
    rejectionDiagnostics: z.array(semanticDiagnosticSchema).min(1).max(20),
    mode: z.literal("live-rejected"),
    reviewStatus: z.literal("rejected-by-policy"),
  })
  .strict();

export type RejectedProposalArtifact = z.infer<
  typeof rejectedProposalArtifactSchema
>;

export interface SemanticRejectionContext {
  readonly proposal: ModelProposal;
  readonly provenance: CompilerTransportProvenance;
  readonly diagnostics: readonly z.infer<typeof semanticDiagnosticSchema>[];
}
