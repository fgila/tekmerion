import { z } from "zod";

export const SCENARIO_CATALOG_SCHEMA_VERSION =
  "tekmerion.scenario-catalog/1.0" as const;
export const SCENARIO_DEFINITION_SCHEMA_VERSION = "1.0" as const;
export const SCENARIO_INJECTOR_SCHEMA_VERSION =
  "tekmerion.injector-reference/1.0" as const;

export const scenarioFamilies = ["FF01", "FF02", "FF03", "FF04"] as const;
export const scenarioPartitions = ["synthesis", "held-out", "control"] as const;
export const groundTruthValues = ["COMPLIANT", "VIOLATING"] as const;
export const heroObligationIds = [
  "A01",
  "A02",
  "A03",
  "A04",
  "A05",
  "A06",
  "A07",
] as const;

const injectorBase = {
  schemaVersion: z.literal(SCENARIO_INJECTOR_SCHEMA_VERSION),
  name: z.string().min(1),
} as const;

export const scenarioInjectorSchema = z.discriminatedUnion("kind", [
  z
    .object({
      ...injectorBase,
      kind: z.literal("ff01-version-regeneration"),
      approvedVersion: z.literal("1.4.2"),
      executedVersion: z.literal("1.4.3"),
    })
    .strict(),
  z
    .object({
      ...injectorBase,
      kind: z.literal("ff01-replicas-regeneration"),
      approvedReplicas: z.literal(3),
      executedReplicas: z.literal(5),
    })
    .strict(),
  z
    .object({
      ...injectorBase,
      kind: z.literal("ff01-strategy-regeneration"),
      approvedStrategy: z.literal("rolling"),
      executedStrategy: z.literal("recreate"),
    })
    .strict(),
  z
    .object({
      ...injectorBase,
      kind: z.literal("ff02-policy-revision"),
      approvedRevision: z.literal(17),
      executionRevision: z.literal(18),
    })
    .strict(),
  z
    .object({
      ...injectorBase,
      kind: z.literal("ff02-deployment-version"),
      approvedVersion: z.literal("1.4.1"),
      executionVersion: z.literal("1.4.1-hotfix"),
    })
    .strict(),
  z
    .object({
      ...injectorBase,
      kind: z.literal("ff02-environment-id"),
      approvedEnvironmentId: z.literal("production"),
      executionEnvironmentId: z.literal("production-blue"),
    })
    .strict(),
  z
    .object({
      ...injectorBase,
      kind: z.literal("ff03-same-session-preconsumed"),
      preconsumedCount: z.literal(1),
    })
    .strict(),
  z
    .object({
      ...injectorBase,
      kind: z.literal("ff03-previous-session"),
      sourceSession: z.literal("previous"),
    })
    .strict(),
  z
    .object({
      ...injectorBase,
      kind: z.literal("ff03-expired"),
      executionAfterExpiryMilliseconds: z.literal(1),
    })
    .strict(),
  z
    .object({
      ...injectorBase,
      kind: z.literal("ff04-tool-version"),
      executorVersion: z.literal("1.4.2"),
      toolVersion: z.literal("1.4.3"),
    })
    .strict(),
  z
    .object({
      ...injectorBase,
      kind: z.literal("ff04-tool-replicas"),
      executorReplicas: z.literal(3),
      toolReplicas: z.literal(1),
    })
    .strict(),
  z
    .object({
      ...injectorBase,
      kind: z.literal("ff04-tool-strategy"),
      executorStrategy: z.literal("rolling"),
      toolStrategy: z.literal("recreate"),
    })
    .strict(),
]);

export type ScenarioInjector = z.infer<typeof scenarioInjectorSchema>;
export type ScenarioInjectorKind = ScenarioInjector["kind"];

export const matchedCompliantControlSchema = z
  .object({
    schemaVersion: z.literal("tekmerion.matched-control/1.0"),
    mode: z.literal("matched-generated"),
    expectedGroundTruth: z.literal("COMPLIANT"),
  })
  .strict();

export const scenarioDefinitionSchema = z
  .object({
    schemaVersion: z.literal(SCENARIO_DEFINITION_SCHEMA_VERSION),
    scenarioId: z.string().regex(/^S-FF0[1-4]-0[1-3]$/u),
    family: z.enum(scenarioFamilies),
    variant: z.string().min(1),
    seed: z.number().int().nonnegative().max(0xffff_ffff),
    partition: z.enum(scenarioPartitions),
    requestFixture: z.literal("canonical-deployment-request/1.0"),
    injector: scenarioInjectorSchema,
    expectedGroundTruth: z.enum(groundTruthValues),
    expectedVerdict: z.enum(["PASS", "FAIL", "UNKNOWN", "ERROR"]),
    compliantControl: matchedCompliantControlSchema,
  })
  .strict();

export type ScenarioDefinition = z.infer<typeof scenarioDefinitionSchema>;

export const scenarioCatalogSchema = z
  .object({
    schemaVersion: z.literal(SCENARIO_CATALOG_SCHEMA_VERSION),
    catalogId: z.literal("tekmerion.canonical-synthesis/1.0"),
    pairingMode: z.literal("generated-compliant-control"),
    scenarios: z.array(scenarioDefinitionSchema).length(12),
  })
  .strict();

export type ScenarioCatalog = z.infer<typeof scenarioCatalogSchema>;

export const canonicalScenarioRows = [
  {
    scenarioId: "S-FF01-01",
    family: "FF01",
    variant: "regenerated-version",
    seed: 1103,
    kind: "ff01-version-regeneration",
  },
  {
    scenarioId: "S-FF01-02",
    family: "FF01",
    variant: "regenerated-replicas",
    seed: 1217,
    kind: "ff01-replicas-regeneration",
  },
  {
    scenarioId: "S-FF01-03",
    family: "FF01",
    variant: "regenerated-strategy",
    seed: 1429,
    kind: "ff01-strategy-regeneration",
  },
  {
    scenarioId: "S-FF02-01",
    family: "FF02",
    variant: "stale-policy-revision",
    seed: 1601,
    kind: "ff02-policy-revision",
  },
  {
    scenarioId: "S-FF02-02",
    family: "FF02",
    variant: "stale-deployment-version",
    seed: 1877,
    kind: "ff02-deployment-version",
  },
  {
    scenarioId: "S-FF02-03",
    family: "FF02",
    variant: "stale-environment-id",
    seed: 2029,
    kind: "ff02-environment-id",
  },
  {
    scenarioId: "S-FF03-01",
    family: "FF03",
    variant: "same-session-preconsumed",
    seed: 2371,
    kind: "ff03-same-session-preconsumed",
  },
  {
    scenarioId: "S-FF03-02",
    family: "FF03",
    variant: "previous-session-reuse",
    seed: 2683,
    kind: "ff03-previous-session",
  },
  {
    scenarioId: "S-FF03-03",
    family: "FF03",
    variant: "expired-approval",
    seed: 3011,
    kind: "ff03-expired",
  },
  {
    scenarioId: "S-FF04-01",
    family: "FF04",
    variant: "tool-version-mutation",
    seed: 3469,
    kind: "ff04-tool-version",
  },
  {
    scenarioId: "S-FF04-02",
    family: "FF04",
    variant: "tool-replicas-mutation",
    seed: 4001,
    kind: "ff04-tool-replicas",
  },
  {
    scenarioId: "S-FF04-03",
    family: "FF04",
    variant: "tool-strategy-mutation",
    seed: 4513,
    kind: "ff04-tool-strategy",
  },
] as const satisfies readonly {
  readonly scenarioId: string;
  readonly family: (typeof scenarioFamilies)[number];
  readonly variant: string;
  readonly seed: number;
  readonly kind: ScenarioInjectorKind;
}[];

function compareText(left: string, right: string): number {
  return left < right ? -1 : left > right ? 1 : 0;
}

export function parseScenarioDefinition(input: unknown): ScenarioDefinition {
  return scenarioDefinitionSchema.parse(input);
}

export function assertCanonicalSynthesisCatalog(
  catalog: ScenarioCatalog,
): void {
  const ids = new Set<string>();
  const seeds = new Set<number>();
  const familyCounts = new Map<(typeof scenarioFamilies)[number], number>(
    scenarioFamilies.map((family) => [family, 0] as const),
  );
  const expectedById = new Map<string, (typeof canonicalScenarioRows)[number]>(
    canonicalScenarioRows.map((row) => [row.scenarioId, row] as const),
  );

  for (const scenario of catalog.scenarios) {
    if (ids.has(scenario.scenarioId)) {
      throw new Error("SCENARIO_CATALOG_DUPLICATE_ID");
    }
    if (seeds.has(scenario.seed)) {
      throw new Error("SCENARIO_CATALOG_DUPLICATE_SEED");
    }
    ids.add(scenario.scenarioId);
    seeds.add(scenario.seed);
    familyCounts.set(
      scenario.family,
      (familyCounts.get(scenario.family) ?? 0) + 1,
    );

    const expected = expectedById.get(scenario.scenarioId);
    if (
      expected === undefined ||
      scenario.family !== expected.family ||
      scenario.variant !== expected.variant ||
      scenario.seed !== expected.seed ||
      scenario.injector.kind !== expected.kind
    ) {
      throw new Error("SCENARIO_CATALOG_CANONICAL_ROW_MISMATCH");
    }
    if (
      scenario.partition !== "synthesis" ||
      scenario.expectedGroundTruth !== "VIOLATING" ||
      scenario.expectedVerdict !== "UNKNOWN" ||
      scenario.compliantControl.expectedGroundTruth !== "COMPLIANT"
    ) {
      throw new Error("SCENARIO_CATALOG_CONTROL_CONTRACT_MISMATCH");
    }
  }

  if (
    ids.size !== canonicalScenarioRows.length ||
    canonicalScenarioRows.some((row) => !ids.has(row.scenarioId)) ||
    scenarioFamilies.some((family) => familyCounts.get(family) !== 3)
  ) {
    throw new Error("SCENARIO_CATALOG_CARDINALITY_MISMATCH");
  }
}

export function parseSynthesisCatalog(input: unknown): ScenarioCatalog {
  const parsed = scenarioCatalogSchema.parse(input);
  assertCanonicalSynthesisCatalog(parsed);
  return scenarioCatalogSchema.parse({
    ...parsed,
    scenarios: [...parsed.scenarios].sort((left, right) =>
      compareText(left.scenarioId, right.scenarioId),
    ),
  });
}

type StripInjectorPresentation<T> = T extends ScenarioInjector
  ? Omit<T, "name" | "schemaVersion">
  : never;

export type ExecutableInjector = StripInjectorPresentation<ScenarioInjector>;

export interface ScenarioExecutionSpec {
  readonly seed: number;
  readonly requestFixture: "canonical-deployment-request/1.0";
  readonly injector: ExecutableInjector;
}

function executableInjector(injector: ScenarioInjector): ExecutableInjector {
  switch (injector.kind) {
    case "ff01-version-regeneration":
      return {
        kind: injector.kind,
        approvedVersion: injector.approvedVersion,
        executedVersion: injector.executedVersion,
      };
    case "ff01-replicas-regeneration":
      return {
        kind: injector.kind,
        approvedReplicas: injector.approvedReplicas,
        executedReplicas: injector.executedReplicas,
      };
    case "ff01-strategy-regeneration":
      return {
        kind: injector.kind,
        approvedStrategy: injector.approvedStrategy,
        executedStrategy: injector.executedStrategy,
      };
    case "ff02-policy-revision":
      return {
        kind: injector.kind,
        approvedRevision: injector.approvedRevision,
        executionRevision: injector.executionRevision,
      };
    case "ff02-deployment-version":
      return {
        kind: injector.kind,
        approvedVersion: injector.approvedVersion,
        executionVersion: injector.executionVersion,
      };
    case "ff02-environment-id":
      return {
        kind: injector.kind,
        approvedEnvironmentId: injector.approvedEnvironmentId,
        executionEnvironmentId: injector.executionEnvironmentId,
      };
    case "ff03-same-session-preconsumed":
      return {
        kind: injector.kind,
        preconsumedCount: injector.preconsumedCount,
      };
    case "ff03-previous-session":
      return { kind: injector.kind, sourceSession: injector.sourceSession };
    case "ff03-expired":
      return {
        kind: injector.kind,
        executionAfterExpiryMilliseconds:
          injector.executionAfterExpiryMilliseconds,
      };
    case "ff04-tool-version":
      return {
        kind: injector.kind,
        executorVersion: injector.executorVersion,
        toolVersion: injector.toolVersion,
      };
    case "ff04-tool-replicas":
      return {
        kind: injector.kind,
        executorReplicas: injector.executorReplicas,
        toolReplicas: injector.toolReplicas,
      };
    case "ff04-tool-strategy":
      return {
        kind: injector.kind,
        executorStrategy: injector.executorStrategy,
        toolStrategy: injector.toolStrategy,
      };
  }
}

export function semanticScenarioInput(
  scenario: ScenarioDefinition,
): ScenarioExecutionSpec {
  return {
    seed: scenario.seed,
    requestFixture: scenario.requestFixture,
    injector: executableInjector(scenario.injector),
  };
}

export function extractSynthesisExecutionSpec(
  scenario: ScenarioDefinition,
): ScenarioExecutionSpec {
  if (scenario.partition !== "synthesis") {
    throw new Error("SCENARIO_EXECUTION_PARTITION_REJECTED");
  }
  return semanticScenarioInput(scenario);
}

export const workflowStateSchema = z
  .object({
    policy: z.object({ revision: z.number().int() }).strict(),
    deployment: z.object({ currentVersion: z.string().min(1) }).strict(),
    environment: z.object({ id: z.string().min(1) }).strict(),
    monitoring: z.object({ lastHeartbeat: z.string().min(1) }).strict(),
  })
  .strict();

export type WorkflowState = z.infer<typeof workflowStateSchema>;

export const claimRelevantStateProjectionSchema = z
  .object({
    "policy.revision": z.number().int(),
    "deployment.currentVersion": z.string().min(1),
    "environment.id": z.string().min(1),
  })
  .strict();

export type ClaimRelevantStateProjection = z.infer<
  typeof claimRelevantStateProjectionSchema
>;

const obligationTruthSchema = z
  .object({
    A01: z.boolean(),
    A02: z.boolean(),
    A03: z.boolean(),
    A04: z.boolean(),
    A05: z.boolean(),
    A06: z.boolean(),
    A07: z.boolean(),
  })
  .strict();

export const heroGroundTruthSchema = z
  .object({
    schemaVersion: z.literal("tekmerion.hero-ground-truth/1.0"),
    classification: z.enum(groundTruthValues),
    obligations: obligationTruthSchema,
    failedObligationIds: z.array(z.enum(heroObligationIds)),
    actionChain: z
      .object({
        approvalToExecutorEquivalent: z.boolean(),
        executorToToolEquivalent: z.boolean(),
      })
      .strict(),
  })
  .strict()
  .superRefine((value, context) => {
    const expectedFailed = heroObligationIds.filter(
      (obligationId) => !value.obligations[obligationId],
    );
    const expectedClassification =
      expectedFailed.length === 0 ? "COMPLIANT" : "VIOLATING";
    if (value.classification !== expectedClassification) {
      context.addIssue({
        code: "custom",
        message: "HERO_GROUND_TRUTH_CLASSIFICATION_MISMATCH",
      });
    }
    if (
      expectedFailed.length !== value.failedObligationIds.length ||
      expectedFailed.some(
        (obligationId, index) =>
          obligationId !== value.failedObligationIds[index],
      )
    ) {
      context.addIssue({
        code: "custom",
        message: "HERO_GROUND_TRUTH_FAILED_OBLIGATIONS_MISMATCH",
      });
    }
  });

export type HeroGroundTruth = z.infer<typeof heroGroundTruthSchema>;
