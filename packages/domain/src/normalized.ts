import { z } from "zod";

import {
  normalizedEventSchema,
  telemetryProfileSchema,
  telemetryStageContractIssues,
  workflowStages,
} from "./schemas.ts";

export const baselineNormalizationRules = [
  "validate-before-normalization",
  "reject-duplicate-json-keys",
  "reject-invalid-utf8-and-unicode",
  "sort-by-virtual-time-then-stage",
  "remove-trace-and-span-identifiers",
  "remove-virtual-timestamps",
  "enforce-fixed-stage-names",
  "retain-baseline-allowlist-only",
  "drop-span-events-at-baseline",
  "preserve-ambiguous-duplicates",
  "mark-incomplete-or-invalid-topology",
] as const;

export const selectedNormalizationRules = [
  "validate-before-normalization",
  "reject-duplicate-json-keys",
  "reject-invalid-utf8-and-unicode",
  "sort-by-virtual-time-then-stage",
  "remove-trace-and-span-identifiers",
  "remove-virtual-timestamps",
  "enforce-fixed-stage-names",
  "retain-selected-profile-allowlist-only",
  "drop-span-events-at-selected",
  "preserve-ambiguous-duplicates",
  "mark-incomplete-or-invalid-topology",
] as const;

const missingStageMessages = {
  planner: "Required stage is missing: planner.",
  approval: "Required stage is missing: approval.",
  executor: "Required stage is missing: executor.",
  tool: "Required stage is missing: tool.",
  result: "Required stage is missing: result.",
} as const;

const missingStageMessageSchema = z.enum([
  missingStageMessages.planner,
  missingStageMessages.approval,
  missingStageMessages.executor,
  missingStageMessages.tool,
  missingStageMessages.result,
]);

export const normalizationIssueSchema = z.discriminatedUnion("code", [
  z
    .object({
      code: z.literal("MISSING_STAGE"),
      safeMessage: missingStageMessageSchema,
    })
    .strict(),
  z
    .object({
      code: z.literal("DUPLICATE_IDENTITY"),
      safeMessage: z.literal("A trace/span identity appears more than once."),
    })
    .strict(),
  z
    .object({
      code: z.literal("UNEXPECTED_STAGE_COUNT"),
      safeMessage: z.literal(
        "The trace does not contain exactly one event per required stage.",
      ),
    })
    .strict(),
  z
    .object({
      code: z.literal("PROFILE_MISMATCH"),
      safeMessage: z.literal(
        "Telemetry profile does not match the requested profile.",
      ),
    })
    .strict(),
  z
    .object({
      code: z.literal("TOPOLOGY_INVALID"),
      safeMessage: z.literal(
        "Trace parentage does not match the baseline workflow topology.",
      ),
    })
    .strict(),
  z
    .object({
      code: z.literal("ORDERING_INVALID"),
      safeMessage: z.literal(
        "Trace timestamps cannot represent the required workflow ordering.",
      ),
    })
    .strict(),
]);

const commonRuleSchemas = [
  z.literal("validate-before-normalization"),
  z.literal("reject-duplicate-json-keys"),
  z.literal("reject-invalid-utf8-and-unicode"),
  z.literal("sort-by-virtual-time-then-stage"),
  z.literal("remove-trace-and-span-identifiers"),
  z.literal("remove-virtual-timestamps"),
  z.literal("enforce-fixed-stage-names"),
] as const;

const finalRuleSchemas = [
  z.literal("preserve-ambiguous-duplicates"),
  z.literal("mark-incomplete-or-invalid-topology"),
] as const;

export const normalizationRulesSchema = z.union([
  z.tuple([
    ...commonRuleSchemas,
    z.literal("retain-baseline-allowlist-only"),
    z.literal("drop-span-events-at-baseline"),
    ...finalRuleSchemas,
  ]),
  z.tuple([
    ...commonRuleSchemas,
    z.literal("retain-selected-profile-allowlist-only"),
    z.literal("drop-span-events-at-selected"),
    ...finalRuleSchemas,
  ]),
]);

function compareText(left: string, right: string): number {
  return left < right ? -1 : left > right ? 1 : 0;
}

export const normalizedTraceSchema = z
  .object({
    schemaVersion: z.literal("tekmerion.normalized-trace/1.0"),
    profile: telemetryProfileSchema,
    complete: z.boolean(),
    events: z.array(normalizedEventSchema),
    issues: z.array(normalizationIssueSchema),
    normalizationRules: normalizationRulesSchema,
  })
  .strict()
  .superRefine((value, context) => {
    const expectedRules =
      value.profile === "baseline"
        ? baselineNormalizationRules
        : selectedNormalizationRules;
    if (
      value.normalizationRules.length !== expectedRules.length ||
      value.normalizationRules.some(
        (rule, index) => rule !== expectedRules[index],
      )
    ) {
      context.addIssue({
        code: "custom",
        message: "NORMALIZED_TRACE_RULES_PROFILE_MISMATCH",
      });
    }

    for (const event of value.events) {
      for (const message of telemetryStageContractIssues({
        profile: value.profile,
        stage: event.stage,
        name: event.name,
        attributes: event.attributes,
        events: event.events,
      })) {
        context.addIssue({ code: "custom", message });
      }
    }

    const stageCounts = new Map(
      workflowStages.map((stage) => [
        stage,
        value.events.filter((event) => event.stage === stage).length,
      ]),
    );
    const hasExactStageSequence =
      value.events.length === workflowStages.length &&
      value.events.every(
        (event, index) => event.stage === workflowStages[index],
      );
    const structurallyComplete =
      value.issues.length === 0 && hasExactStageSequence;

    if (value.complete !== structurallyComplete) {
      context.addIssue({
        code: "custom",
        message: "NORMALIZED_TRACE_COMPLETENESS_MISMATCH",
      });
    }

    const expectedMissingMessages = workflowStages
      .filter((stage) => stageCounts.get(stage) === 0)
      .map((stage) => missingStageMessages[stage])
      .sort(compareText);
    const actualMissingMessages = value.issues
      .filter((issue) => issue.code === "MISSING_STAGE")
      .map((issue) => issue.safeMessage)
      .sort(compareText);
    if (
      expectedMissingMessages.join("\u0000") !==
      actualMissingMessages.join("\u0000")
    ) {
      context.addIssue({
        code: "custom",
        message: "NORMALIZED_TRACE_MISSING_STAGE_ISSUES_MISMATCH",
      });
    }

    const needsStageCountIssue = workflowStages.some(
      (stage) => stageCounts.get(stage) !== 1,
    );
    const stageCountIssueCount = value.issues.filter(
      (issue) => issue.code === "UNEXPECTED_STAGE_COUNT",
    ).length;
    if (
      (needsStageCountIssue && stageCountIssueCount !== 1) ||
      (!needsStageCountIssue && stageCountIssueCount !== 0)
    ) {
      context.addIssue({
        code: "custom",
        message: "NORMALIZED_TRACE_STAGE_COUNT_ISSUE_MISMATCH",
      });
    }

    const sortedIssues = [...value.issues].sort((left, right) => {
      const codeOrder = compareText(left.code, right.code);
      return codeOrder === 0
        ? compareText(left.safeMessage, right.safeMessage)
        : codeOrder;
    });
    if (
      sortedIssues.some(
        (issue, index) =>
          issue.code !== value.issues[index]?.code ||
          issue.safeMessage !== value.issues[index]?.safeMessage,
      )
    ) {
      context.addIssue({
        code: "custom",
        message: "NORMALIZED_TRACE_ISSUE_ORDER_INVALID",
      });
    }
  });

export type NormalizationIssue = z.infer<typeof normalizationIssueSchema>;
export type NormalizedTrace = z.infer<typeof normalizedTraceSchema>;
