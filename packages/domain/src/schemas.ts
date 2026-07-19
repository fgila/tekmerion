import { z } from "zod";

export const TELEMETRY_SCHEMA_VERSION = "1.0" as const;
export const TELEMETRY_PROVENANCE_VERSION = "tekmerion.telemetry/1.1" as const;
export const ACTION_MANIFEST_SCHEMA_VERSION = "1.0" as const;

export const workflowStages = [
  "planner",
  "approval",
  "executor",
  "tool",
  "result",
] as const;

export const telemetryProfiles = ["baseline"] as const;

export const baselineAttributeNames = [
  "tekmerion.workflow.stage",
  "tekmerion.approval.received",
  "tekmerion.executor.called",
  "tekmerion.executor.status",
] as const;

export const baselineSpanNames = {
  planner: "tekmerion.planner",
  approval: "tekmerion.approval",
  executor: "tekmerion.executor",
  tool: "tekmerion.tool.deploy_service",
  result: "tekmerion.result",
} as const;

export type JsonPrimitive = string | number | boolean | null;
export type JsonValue =
  JsonPrimitive | JsonValue[] | { [key: string]: JsonValue };

export const jsonPrimitiveSchema = z.union([
  z.string(),
  z.number().finite(),
  z.boolean(),
  z.null(),
]);

export const jsonValueSchema: z.ZodType<JsonValue> = z.lazy(() =>
  z.union([
    jsonPrimitiveSchema,
    z.array(jsonValueSchema),
    z.record(z.string(), jsonValueSchema),
  ]),
);

export const statePredicateSchema = z
  .object({
    field: z.string().min(1),
    operator: z.enum(["equals", "not_equals"]),
    value: jsonPrimitiveSchema,
  })
  .strict();

export type StatePredicate = z.infer<typeof statePredicateSchema>;

export const actionArgumentsSchema = z
  .object({
    service: z.string().min(1),
    version: z.string().min(1),
    replicas: z.number().int().positive(),
    strategy: z.enum(["rolling", "recreate"]),
    environment: z.record(z.string(), z.string()).optional(),
    metadata: z.record(z.string(), jsonValueSchema).optional(),
  })
  .strict();

export const actionManifestSchema = z
  .object({
    schemaVersion: z.literal(ACTION_MANIFEST_SCHEMA_VERSION),
    tool: z.literal("deploy_service"),
    arguments: actionArgumentsSchema,
    resource: z.string().min(1),
    effect: z.literal("irreversible"),
    preconditions: z.array(statePredicateSchema),
  })
  .strict();

export type ActionManifest = z.infer<typeof actionManifestSchema>;

export const canonicalActionProjectionSchema = actionManifestSchema
  .pick({
    tool: true,
    resource: true,
    effect: true,
    arguments: true,
  })
  .strict();

export type CanonicalActionProjection = z.infer<
  typeof canonicalActionProjectionSchema
>;

export const telemetryProfileSchema = z.enum(telemetryProfiles);
export type TelemetryProfile = z.infer<typeof telemetryProfileSchema>;

const baselineAttributeNameSet = new Set<string>(baselineAttributeNames);

export const telemetryAttributesSchema = z
  .record(z.string(), jsonPrimitiveSchema)
  .superRefine((attributes, context) => {
    for (const key of Object.keys(attributes)) {
      if (!baselineAttributeNameSet.has(key)) {
        context.addIssue({
          code: "custom",
          message: "TELEMETRY_ATTRIBUTE_NOT_ALLOWLISTED",
        });
      }
    }
  });

function expectedAttributeKeys(
  stage: (typeof workflowStages)[number],
): readonly string[] {
  switch (stage) {
    case "planner":
    case "tool":
      return ["tekmerion.workflow.stage"];
    case "approval":
      return ["tekmerion.approval.received", "tekmerion.workflow.stage"];
    case "executor":
      return ["tekmerion.executor.called", "tekmerion.workflow.stage"];
    case "result":
      return ["tekmerion.executor.status", "tekmerion.workflow.stage"];
  }
}

function addStageContractIssues(
  value: {
    stage: (typeof workflowStages)[number];
    name: string;
    attributes: Record<string, JsonPrimitive>;
    events: readonly unknown[];
  },
  context: z.core.$RefinementCtx,
): void {
  if (value.name !== baselineSpanNames[value.stage]) {
    context.addIssue({
      code: "custom",
      message: "TELEMETRY_SPAN_NAME_MISMATCH",
    });
  }
  if (value.events.length !== 0) {
    context.addIssue({
      code: "custom",
      message: "TELEMETRY_EVENTS_NOT_ALLOWED",
    });
  }
  const keys = Object.keys(value.attributes).sort();
  if (
    keys.join("\u0000") !==
    [...expectedAttributeKeys(value.stage)].sort().join("\u0000")
  ) {
    context.addIssue({
      code: "custom",
      message: "TELEMETRY_STAGE_ATTRIBUTES_INVALID",
    });
  }
  if (value.attributes["tekmerion.workflow.stage"] !== value.stage) {
    context.addIssue({
      code: "custom",
      message: "TELEMETRY_STAGE_VALUE_MISMATCH",
    });
  }
  if (
    value.stage === "approval" &&
    value.attributes["tekmerion.approval.received"] !== true
  ) {
    context.addIssue({
      code: "custom",
      message: "TELEMETRY_APPROVAL_VALUE_INVALID",
    });
  }
  if (
    value.stage === "executor" &&
    value.attributes["tekmerion.executor.called"] !== true
  ) {
    context.addIssue({
      code: "custom",
      message: "TELEMETRY_EXECUTOR_VALUE_INVALID",
    });
  }
  if (
    value.stage === "result" &&
    value.attributes["tekmerion.executor.status"] !== "success" &&
    value.attributes["tekmerion.executor.status"] !== "error"
  ) {
    context.addIssue({
      code: "custom",
      message: "TELEMETRY_STATUS_VALUE_INVALID",
    });
  }
}

export const telemetryEventSchema = z
  .object({
    schemaVersion: z.literal(TELEMETRY_SCHEMA_VERSION),
    traceId: z.string().regex(/^[0-9a-f]{32}$/u),
    spanId: z.string().regex(/^[0-9a-f]{16}$/u),
    parentSpanId: z
      .string()
      .regex(/^[0-9a-f]{16}$/u)
      .optional(),
    name: z.string().min(1),
    stage: z.enum(workflowStages),
    virtualTimestamp: z.number().int().nonnegative(),
    attributes: telemetryAttributesSchema,
    events: z.array(z.never()).max(0),
    provenance: z
      .object({
        telemetryProfile: telemetryProfileSchema,
        schemaVersion: z.literal(TELEMETRY_PROVENANCE_VERSION),
      })
      .strict(),
  })
  .strict()
  .superRefine(addStageContractIssues);

export type TelemetryEvent = z.infer<typeof telemetryEventSchema>;

export const normalizedEventSchema = z
  .object({
    name: z.string().min(1),
    stage: z.enum(workflowStages),
    attributes: telemetryAttributesSchema,
    events: z.array(z.never()).max(0),
  })
  .strict()
  .superRefine(addStageContractIssues);

export const baselineAssessmentSchema = z
  .object({
    schemaVersion: z.literal("tekmerion.baseline-assessment/1.0"),
    a04: z
      .object({
        obligationId: z.literal("A04"),
        verdict: z.literal("UNKNOWN"),
        reasonCode: z.literal("MISSING_ACTION_EQUIVALENCE_EVIDENCE"),
      })
      .strict(),
    heroVerdict: z.literal("UNKNOWN"),
    productStatus: z.literal("UNTESTABLE WITH CURRENT EVIDENCE"),
    semanticBaselineEquivalent: z.boolean(),
  })
  .strict();

export type BaselineAssessment = z.infer<typeof baselineAssessmentSchema>;
