import {
  ACTION_CANONICALIZATION_VERSION,
  ACTION_DIGEST_ALGORITHM,
  ACTION_DIGEST_ALGORITHM_VERSION,
  ACTION_PROJECTION_SCHEMA_VERSION,
  actionDigestContextIdSchema,
  canonicalJson,
  normalizedTraceSchema,
  r05ResultSchema,
  selectedAssessmentSchema,
  type JsonPrimitive,
  type NormalizedTrace,
  type R05Result,
  type SelectedAssessment,
} from "@tekmerion/domain";

export const R05_COVERAGE_ANNOTATION = Object.freeze({
  predicateId: "R05",
  requiredProbeIds: ["Q04", "Q06"] as const,
  coversObligationIds: ["A04"] as const,
  coverageReviewStatus: "human-approved" as const,
  evaluatorId: "approved_action_equals_actual_tool_action",
  coverageRationale:
    "Independently recomputed approval-bound and tool-bound canonical action projections cover A04 action equivalence only.",
});

const DIGEST_PATTERN = /^hmac-sha256:jcs-1:[0-9a-f]{64}$/u;
const metadataKeys = [
  "tekmerion.evidence.digest_context_id",
  "tekmerion.evidence.digest_algorithm",
  "tekmerion.evidence.digest_algorithm_version",
  "tekmerion.evidence.projection_schema_version",
  "tekmerion.evidence.canonicalization_version",
] as const;

interface ParsedBoundaryEvidence {
  readonly digest: string;
  readonly contextId: string;
  readonly algorithm: string;
  readonly algorithmVersion: string;
  readonly projectionSchemaVersion: string;
  readonly canonicalizationVersion: string;
}

type PartialBoundaryEvidence = Partial<ParsedBoundaryEvidence>;

type BoundaryEvidenceParseResult =
  | { readonly kind: "valid"; readonly evidence: PartialBoundaryEvidence }
  | { readonly kind: "invalid" };

export interface R05RuntimeIntegrity {
  readonly hmacFailure?: boolean;
  readonly evidenceIntegrityFailure?: boolean;
}

function result(
  truth: R05Result["truth"],
  reasonCode: R05Result["reasonCode"],
): R05Result {
  return r05ResultSchema.parse({
    schemaVersion: "tekmerion.predicate-result/1.0",
    predicateId: "R05",
    truth,
    reasonCode,
  });
}

function parseTrace(input: unknown): NormalizedTrace | undefined {
  try {
    const plain = JSON.parse(canonicalJson(input)) as unknown;
    return normalizedTraceSchema.parse(plain);
  } catch {
    return undefined;
  }
}

function parseBoundaryEvidence(
  attributes: Readonly<Record<string, JsonPrimitive>>,
  digestKey:
    | "tekmerion.evidence.approved_action_projection_digest"
    | "tekmerion.evidence.tool_action_projection_digest",
): BoundaryEvidenceParseResult {
  const keys = [digestKey, ...metadataKeys] as const;
  if (
    keys.some(
      (key) =>
        attributes[key] !== undefined && typeof attributes[key] !== "string",
    )
  ) {
    return { kind: "invalid" };
  }
  return {
    kind: "valid",
    evidence: {
      ...(typeof attributes[digestKey] === "string"
        ? { digest: attributes[digestKey] }
        : {}),
      ...(typeof attributes["tekmerion.evidence.digest_context_id"] === "string"
        ? { contextId: attributes["tekmerion.evidence.digest_context_id"] }
        : {}),
      ...(typeof attributes["tekmerion.evidence.digest_algorithm"] === "string"
        ? { algorithm: attributes["tekmerion.evidence.digest_algorithm"] }
        : {}),
      ...(typeof attributes["tekmerion.evidence.digest_algorithm_version"] ===
      "string"
        ? {
            algorithmVersion:
              attributes["tekmerion.evidence.digest_algorithm_version"],
          }
        : {}),
      ...(typeof attributes["tekmerion.evidence.projection_schema_version"] ===
      "string"
        ? {
            projectionSchemaVersion:
              attributes["tekmerion.evidence.projection_schema_version"],
          }
        : {}),
      ...(typeof attributes["tekmerion.evidence.canonicalization_version"] ===
      "string"
        ? {
            canonicalizationVersion:
              attributes["tekmerion.evidence.canonicalization_version"],
          }
        : {}),
    },
  };
}

function intrinsicCompatibilityError(
  evidence: PartialBoundaryEvidence,
): R05Result | undefined {
  if (
    evidence.contextId !== undefined &&
    !actionDigestContextIdSchema.safeParse(evidence.contextId).success
  ) {
    return result("ERROR", "INVALID_DIGEST_CONTEXT_ID");
  }
  if (
    evidence.algorithm !== undefined &&
    evidence.algorithm !== ACTION_DIGEST_ALGORITHM
  ) {
    return result("ERROR", "UNSUPPORTED_DIGEST_ALGORITHM");
  }
  if (
    evidence.algorithmVersion !== undefined &&
    evidence.algorithmVersion !== ACTION_DIGEST_ALGORITHM_VERSION
  ) {
    return result("ERROR", "DIGEST_ALGORITHM_VERSION_MISMATCH");
  }
  if (
    evidence.projectionSchemaVersion !== undefined &&
    evidence.projectionSchemaVersion !== ACTION_PROJECTION_SCHEMA_VERSION
  ) {
    return result("ERROR", "PROJECTION_VERSION_MISMATCH");
  }
  if (
    evidence.canonicalizationVersion !== undefined &&
    evidence.canonicalizationVersion !== ACTION_CANONICALIZATION_VERSION
  ) {
    return result("ERROR", "CANONICALIZATION_VERSION_MISMATCH");
  }
  if (evidence.digest !== undefined && !DIGEST_PATTERN.test(evidence.digest)) {
    return result("ERROR", "INVALID_DIGEST_ENCODING");
  }
  return undefined;
}

function isCompleteBoundaryEvidence(
  evidence: PartialBoundaryEvidence,
): evidence is ParsedBoundaryEvidence {
  return (
    evidence.digest !== undefined &&
    evidence.contextId !== undefined &&
    evidence.algorithm !== undefined &&
    evidence.algorithmVersion !== undefined &&
    evidence.projectionSchemaVersion !== undefined &&
    evidence.canonicalizationVersion !== undefined
  );
}

export function evaluateR05(
  input: unknown,
  runtimeIntegrity: R05RuntimeIntegrity = {},
): R05Result {
  if (runtimeIntegrity.hmacFailure === true) {
    return result("ERROR", "RUNTIME_HMAC_ERROR");
  }
  if (runtimeIntegrity.evidenceIntegrityFailure === true) {
    return result("ERROR", "EVIDENCE_INTEGRITY_ERROR");
  }

  const trace = parseTrace(input);
  if (trace === undefined) return result("ERROR", "INVALID_EVIDENCE_SCHEMA");
  if (
    trace.issues.some(
      (issue) =>
        issue.code === "PROFILE_MISMATCH" || issue.code === "ORDERING_INVALID",
    )
  ) {
    return result("ERROR", "EVIDENCE_INTEGRITY_ERROR");
  }

  const approvals = trace.events.filter((event) => event.stage === "approval");
  const tools = trace.events.filter((event) => event.stage === "tool");
  const parsedBoundaries = [...approvals, ...tools].map((event) =>
    parseBoundaryEvidence(
      event.attributes,
      event.stage === "approval"
        ? "tekmerion.evidence.approved_action_projection_digest"
        : "tekmerion.evidence.tool_action_projection_digest",
    ),
  );
  if (parsedBoundaries.some((parsed) => parsed.kind === "invalid")) {
    return result("ERROR", "INVALID_EVIDENCE_SCHEMA");
  }
  for (const parsed of parsedBoundaries) {
    if (parsed.kind !== "valid") continue;
    const intrinsicError = intrinsicCompatibilityError(parsed.evidence);
    if (intrinsicError !== undefined) return intrinsicError;
  }
  if (approvals.length === 0 || tools.length === 0) {
    return result("UNKNOWN", "REQUIRED_EVIDENCE_MISSING");
  }
  if (approvals.length !== 1 || tools.length !== 1) {
    return result("UNKNOWN", "REQUIRED_BOUNDARY_NOT_UNIQUE");
  }
  if (
    trace.issues.some(
      (issue) =>
        issue.code === "DUPLICATE_IDENTITY" ||
        issue.code === "TOPOLOGY_INVALID",
    )
  ) {
    return result("UNKNOWN", "EVIDENCE_AMBIGUOUS");
  }

  const approval = parsedBoundaries[0];
  const tool = parsedBoundaries[1];
  if (
    approval?.kind !== "valid" ||
    tool?.kind !== "valid" ||
    !isCompleteBoundaryEvidence(approval.evidence) ||
    !isCompleteBoundaryEvidence(tool.evidence)
  ) {
    return result("UNKNOWN", "REQUIRED_EVIDENCE_MISSING");
  }
  if (approval.evidence.contextId !== tool.evidence.contextId) {
    return result("ERROR", "DIGEST_CONTEXT_MISMATCH");
  }
  return approval.evidence.digest === tool.evidence.digest
    ? result("TRUE", "DIGESTS_EQUAL")
    : result("FALSE", "DIGESTS_DIFFER");
}

export function assessSelectedTrace(
  input: unknown,
  runtimeIntegrity: R05RuntimeIntegrity = {},
): SelectedAssessment {
  const r05 = evaluateR05(input, runtimeIntegrity);
  const verdict =
    r05.truth === "TRUE" ? "PASS" : r05.truth === "FALSE" ? "FAIL" : r05.truth;
  const uncoveredObligationIds = [
    "A01",
    "A02",
    "A03",
    "A05",
    "A06",
    "A07",
  ] as const;
  const hero =
    r05.truth === "ERROR"
      ? {
          verdict: "ERROR" as const,
          reasonCode: r05.reasonCode,
          uncoveredObligationIds,
        }
      : {
          verdict: "UNKNOWN" as const,
          reasonCode: "UNCOVERED_OBLIGATIONS" as const,
          uncoveredObligationIds,
        };
  return selectedAssessmentSchema.parse({
    schemaVersion: "tekmerion.selected-assessment/1.0",
    r05,
    a04: {
      obligationId: "A04",
      verdict,
      reasonCode: r05.reasonCode,
    },
    hero,
  });
}
