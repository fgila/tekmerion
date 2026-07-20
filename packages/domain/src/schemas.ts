import { z } from "zod";

export const TELEMETRY_SCHEMA_VERSION = "1.0" as const;
export const TELEMETRY_PROVENANCE_VERSION = "tekmerion.telemetry/1.1" as const;
export const ACTION_MANIFEST_SCHEMA_VERSION = "1.0" as const;
export const ACTION_PROJECTION_SCHEMA_VERSION =
  "tekmerion.canonical-action-projection/1.0" as const;
export const ACTION_DIGEST_ALGORITHM = "hmac-sha256" as const;
export const ACTION_DIGEST_ALGORITHM_VERSION = "1" as const;
export const ACTION_CANONICALIZATION_VERSION = "jcs-1" as const;

export const workflowStages = [
  "planner",
  "approval",
  "executor",
  "tool",
  "result",
] as const;

export const telemetryProfiles = ["baseline", "selected"] as const;

// These bounded alternatives exist only to exercise schema-valid semantic
// mutations. The canonical demo remains deploy_service/irreversible.
export const actionToolNames = ["deploy_service", "preview_deploy"] as const;
export const actionEffectNames = ["irreversible", "reversible"] as const;

export const baselineAttributeNames = [
  "tekmerion.workflow.stage",
  "tekmerion.approval.received",
  "tekmerion.executor.called",
  "tekmerion.executor.status",
] as const;

export const selectedEvidenceAttributeNames = [
  "tekmerion.evidence.approved_action_projection_digest",
  "tekmerion.evidence.tool_action_projection_digest",
  "tekmerion.evidence.digest_context_id",
  "tekmerion.evidence.digest_algorithm",
  "tekmerion.evidence.digest_algorithm_version",
  "tekmerion.evidence.projection_schema_version",
  "tekmerion.evidence.canonicalization_version",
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
    tool: z.enum(actionToolNames),
    arguments: actionArgumentsSchema,
    resource: z.string().min(1),
    effect: z.enum(actionEffectNames),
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

export const actionDigestContextIdSchema = z
  .string()
  .regex(/^ctx-sha256:[0-9a-f]{64}$/u);

export const telemetryProfileSchema = z.enum(telemetryProfiles);
export type TelemetryProfile = z.infer<typeof telemetryProfileSchema>;

const telemetryAttributeNameSet = new Set<string>([
  ...baselineAttributeNames,
  ...selectedEvidenceAttributeNames,
]);

const actionDigestPattern = /^hmac-sha256:jcs-1:[0-9a-f]{64}$/u;

export const telemetryAttributesSchema = z
  .record(z.string(), jsonPrimitiveSchema)
  .superRefine((attributes, context) => {
    for (const key of Object.keys(attributes)) {
      if (!telemetryAttributeNameSet.has(key)) {
        context.addIssue({
          code: "custom",
          message: "TELEMETRY_ATTRIBUTE_NOT_ALLOWLISTED",
        });
      }
    }
  });

function requiredAttributeKeys(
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

function allowedAttributeKeys(
  profile: TelemetryProfile,
  stage: (typeof workflowStages)[number],
): readonly string[] {
  const required = requiredAttributeKeys(stage);
  if (profile !== "selected") return required;
  if (stage === "approval") {
    return [
      ...required,
      "tekmerion.evidence.approved_action_projection_digest",
      "tekmerion.evidence.digest_context_id",
      "tekmerion.evidence.digest_algorithm",
      "tekmerion.evidence.digest_algorithm_version",
      "tekmerion.evidence.projection_schema_version",
      "tekmerion.evidence.canonicalization_version",
    ];
  }
  if (stage === "tool") {
    return [
      ...required,
      "tekmerion.evidence.tool_action_projection_digest",
      "tekmerion.evidence.digest_context_id",
      "tekmerion.evidence.digest_algorithm",
      "tekmerion.evidence.digest_algorithm_version",
      "tekmerion.evidence.projection_schema_version",
      "tekmerion.evidence.canonicalization_version",
    ];
  }
  return required;
}

export function telemetryStageContractIssues(value: {
  readonly profile: TelemetryProfile;
  readonly stage: (typeof workflowStages)[number];
  readonly name: string;
  readonly attributes: Readonly<Record<string, JsonPrimitive>>;
  readonly events: readonly unknown[];
}): readonly string[] {
  const issues: string[] = [];
  if (value.name !== baselineSpanNames[value.stage]) {
    issues.push("TELEMETRY_SPAN_NAME_MISMATCH");
  }
  if (value.events.length !== 0) {
    issues.push("TELEMETRY_EVENTS_NOT_ALLOWED");
  }

  const required = new Set(requiredAttributeKeys(value.stage));
  const allowed = new Set(allowedAttributeKeys(value.profile, value.stage));
  const keys = Object.keys(value.attributes);
  if (
    keys.some((key) => !allowed.has(key)) ||
    [...required].some((key) => !keys.includes(key))
  ) {
    issues.push("TELEMETRY_STAGE_ATTRIBUTES_INVALID");
  }
  if (value.attributes["tekmerion.workflow.stage"] !== value.stage) {
    issues.push("TELEMETRY_STAGE_VALUE_MISMATCH");
  }
  if (
    value.stage === "approval" &&
    value.attributes["tekmerion.approval.received"] !== true
  ) {
    issues.push("TELEMETRY_APPROVAL_VALUE_INVALID");
  }
  if (
    value.stage === "executor" &&
    value.attributes["tekmerion.executor.called"] !== true
  ) {
    issues.push("TELEMETRY_EXECUTOR_VALUE_INVALID");
  }
  if (
    value.stage === "result" &&
    value.attributes["tekmerion.executor.status"] !== "success" &&
    value.attributes["tekmerion.executor.status"] !== "error"
  ) {
    issues.push("TELEMETRY_STATUS_VALUE_INVALID");
  }
  return issues;
}

function addStageContractIssues(
  value: {
    stage: (typeof workflowStages)[number];
    name: string;
    attributes: Record<string, JsonPrimitive>;
    events: readonly unknown[];
    provenance: { telemetryProfile: TelemetryProfile };
  },
  context: z.core.$RefinementCtx,
): void {
  for (const message of telemetryStageContractIssues({
    profile: value.provenance.telemetryProfile,
    stage: value.stage,
    name: value.name,
    attributes: value.attributes,
    events: value.events,
  })) {
    context.addIssue({ code: "custom", message });
  }

  if (value.provenance.telemetryProfile !== "selected") return;
  const digestKey =
    value.stage === "approval"
      ? "tekmerion.evidence.approved_action_projection_digest"
      : value.stage === "tool"
        ? "tekmerion.evidence.tool_action_projection_digest"
        : undefined;
  const digest =
    digestKey === undefined ? undefined : value.attributes[digestKey];
  if (
    digest !== undefined &&
    (typeof digest !== "string" || !actionDigestPattern.test(digest))
  ) {
    context.addIssue({
      code: "custom",
      message: "TELEMETRY_EVIDENCE_DIGEST_INVALID",
    });
  }

  const contextId = value.attributes["tekmerion.evidence.digest_context_id"];
  if (
    contextId !== undefined &&
    !actionDigestContextIdSchema.safeParse(contextId).success
  ) {
    context.addIssue({
      code: "custom",
      message: "TELEMETRY_EVIDENCE_CONTEXT_ID_INVALID",
    });
  }

  const expectedMetadata = {
    "tekmerion.evidence.digest_algorithm": ACTION_DIGEST_ALGORITHM,
    "tekmerion.evidence.digest_algorithm_version":
      ACTION_DIGEST_ALGORITHM_VERSION,
    "tekmerion.evidence.projection_schema_version":
      ACTION_PROJECTION_SCHEMA_VERSION,
    "tekmerion.evidence.canonicalization_version":
      ACTION_CANONICALIZATION_VERSION,
  } as const;
  for (const [key, expected] of Object.entries(expectedMetadata)) {
    const actual = value.attributes[key];
    if (actual !== undefined && actual !== expected) {
      context.addIssue({
        code: "custom",
        message: "TELEMETRY_EVIDENCE_METADATA_INVALID",
      });
      break;
    }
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
  .strict();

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
