import { createHash } from "node:crypto";

import {
  ACTION_MANIFEST_SCHEMA_VERSION,
  TELEMETRY_SCHEMA_VERSION,
  baselineAttributeNames,
  canonicalJson,
} from "@tekmerion/domain";

import {
  compilerInputManifestSchema,
  type CompilerInputManifest,
} from "./contracts.ts";
import { CompilerError } from "./errors.ts";
import {
  CLAIM_COMPILER_OUTPUT_SCHEMA_VERSION,
  COMPILER_INPUT_SCHEMA_VERSION,
  FORMAL_MODEL_VERSION,
  HERO_GUARANTEE,
  MAX_COMPILER_PREDICATES,
  MAX_COMPILER_PROBES,
  PROMPT_TEMPLATE_VERSION,
  canonicalObligationRegistry,
  canonicalPredicateRegistry,
  canonicalProbeRegistry,
} from "./registry.ts";
import { buildDeterministicSymbolIndex } from "./symbol-index.ts";

const prohibitedManifestKeys = new Set([
  "branch",
  "commit",
  "expectedGroundTruth",
  "expectedVerdict",
  "family",
  "faultFamily",
  "groundTruth",
  "injector",
  "partition",
  "scenarioId",
  "seed",
]);

function findProhibitedKeys(value: unknown, found: string[] = []): string[] {
  if (Array.isArray(value)) {
    for (const item of value) findProhibitedKeys(item, found);
    return found;
  }
  if (value === null || typeof value !== "object") return found;
  for (const [key, nested] of Object.entries(value)) {
    if (prohibitedManifestKeys.has(key)) found.push(key);
    findProhibitedKeys(nested, found);
  }
  return found;
}

export function computeInputManifestDigest(
  manifestWithoutDigest: Omit<CompilerInputManifest, "inputManifestDigest">,
): string {
  const digest = createHash("sha256")
    .update(canonicalJson(manifestWithoutDigest), "utf8")
    .digest("hex");
  return `sha256:${digest}`;
}

export function validateInputManifest(input: unknown): CompilerInputManifest {
  const parsed = compilerInputManifestSchema.safeParse(input);
  if (!parsed.success) {
    throw new CompilerError({
      code: "COMPILER_INPUT_INVALID",
      message: "CompilerInputManifest failed strict schema validation.",
      recoveryAction: "Rebuild the minimized manifest from the approved index.",
      details: parsed.error.issues.map(
        (issue) => `${issue.path.join(".")}: ${issue.code}`,
      ),
    });
  }
  const { inputManifestDigest, ...unsigned } = parsed.data;
  const expectedDigest = computeInputManifestDigest(unsigned);
  if (inputManifestDigest !== expectedDigest) {
    throw new CompilerError({
      code: "COMPILER_INPUT_INVALID",
      message:
        "CompilerInputManifest digest does not match its semantic content.",
      recoveryAction:
        "Rebuild the manifest; do not edit generated input manually.",
    });
  }
  const prohibitedKeys = findProhibitedKeys(unsigned);
  if (prohibitedKeys.length > 0) {
    throw new CompilerError({
      code: "COMPILER_INPUT_INVALID",
      message: "CompilerInputManifest contains control-plane fields.",
      recoveryAction:
        "Remove scenario, ground-truth, partition, and Git metadata.",
      details: prohibitedKeys,
    });
  }
  return parsed.data;
}

export async function buildCompilerInputManifest(
  workspaceRoot: string,
): Promise<CompilerInputManifest> {
  const symbolIndex = await buildDeterministicSymbolIndex(workspaceRoot);
  const unsigned: Omit<CompilerInputManifest, "inputManifestDigest"> = {
    schemaVersion: COMPILER_INPUT_SCHEMA_VERSION,
    promptTemplateVersion: PROMPT_TEMPLATE_VERSION,
    guarantee: HERO_GUARANTEE,
    obligationRegistry: canonicalObligationRegistry.map((entry) => ({
      ...entry,
    })),
    candidateRegistry: {
      probes: canonicalProbeRegistry.map((entry) => ({
        probeId: entry.probeId,
        name: entry.name,
        obligationIds: [...entry.obligationIds],
      })),
      predicates: canonicalPredicateRegistry.map((entry) => ({
        predicateId: entry.predicateId,
        name: entry.name,
        evaluatorId: entry.evaluatorId,
        requiredProbeIds: [...entry.requiredProbeIds],
        obligationIds: [...entry.obligationIds],
      })),
    },
    baselineTelemetryFieldNames: [...baselineAttributeNames],
    evidenceConstraints: {
      prohibitedRetainedContent: [
        "raw-user-prompts",
        "raw-action-manifests",
        "credentials-and-secrets",
        "held-out-content",
        "ground-truth-control-fields",
      ],
      allowedEvidenceForms: [
        "bounded-identifiers",
        "session-scoped-keyed-digests",
        "virtual-clock-metadata",
        "bounded-consumption-metadata",
        "trace-lineage-distractor",
      ],
      maximumProbeCandidates: MAX_COMPILER_PROBES,
      maximumPredicateCandidates: MAX_COMPILER_PREDICATES,
    },
    pathPolicy: {
      allowedSourcePaths: [
        ...new Set(symbolIndex.entries.map((entry) => entry.path)),
      ].sort(),
      prohibitedPathFamilies: [
        ".env*",
        ".git/**",
        ".tekmerion/**",
        "artifacts/**",
        "docs/**",
        "experiments/scenarios/held-out/**",
        "fixtures/model/**",
        "hackathon/**",
        "node_modules/**",
        "tests/**",
      ],
    },
    symbolIndex: {
      schemaVersion: symbolIndex.schemaVersion,
      entries: [...symbolIndex.entries],
    },
    sourceExcerpts: [...symbolIndex.excerpts],
    schemaVersions: {
      formalModel: FORMAL_MODEL_VERSION,
      actionManifest: ACTION_MANIFEST_SCHEMA_VERSION,
      telemetry: TELEMETRY_SCHEMA_VERSION,
      compilerInput: COMPILER_INPUT_SCHEMA_VERSION,
      compilerOutput: CLAIM_COMPILER_OUTPUT_SCHEMA_VERSION,
    },
  };
  return validateInputManifest({
    ...unsigned,
    inputManifestDigest: computeInputManifestDigest(unsigned),
  });
}
