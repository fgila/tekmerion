import { createHash } from "node:crypto";
import {
  existsSync,
  lstatSync,
  mkdirSync,
  readFileSync,
  realpathSync,
  writeFileSync,
} from "node:fs";
import { resolve, sep } from "node:path";

import {
  canonicalJson,
  createVirtualClock,
  p1VerificationInputSchema,
  type NormalizedTrace,
  type P1VerificationInput,
  type SelectedAssessment,
  type TelemetryEvent,
} from "@tekmerion/domain";
import {
  assessSelectedTrace,
  createToyOracleInput,
  exactSelect,
  type ExactOracleResult,
} from "@tekmerion/proof";
import {
  createSelectedObserver,
  normalizeTelemetry,
  readTelemetryJsonl,
  writeProjectStateText,
} from "@tekmerion/telemetry";
import {
  createActionDigestContext,
  manifestDriftMutation,
  runDeploymentWorkflow,
  type WorkflowRunResult,
} from "@tekmerion/workflow";

import {
  P1A_INITIAL_TIME,
  P1A_REQUEST,
  P1A_SEED,
  assertP1aContract,
  runP1aPair,
  type P1aPairResult,
} from "./p1a-lib.ts";

export interface P1bSelectedRun {
  readonly workflow: WorkflowRunResult;
  readonly telemetry: readonly TelemetryEvent[];
  readonly normalized: NormalizedTrace;
  readonly assessment: SelectedAssessment;
}

export interface P1bResult {
  readonly baseline: P1aPairResult;
  readonly selected: {
    readonly compliant: P1bSelectedRun;
    readonly ff01: P1bSelectedRun;
  };
  readonly oracle: ExactOracleResult;
  readonly evidenceBytes: {
    readonly compliant: number;
    readonly ff01: number;
    readonly total: number;
  };
  readonly contract: {
    readonly sameStages: boolean;
    readonly sameEventCount: boolean;
    readonly sameStatus: boolean;
    readonly sameIdentifiers: boolean;
    readonly sameTopologyAndTiming: boolean;
    readonly sameEvidenceFieldNames: boolean;
    readonly nonEvidenceSemanticsEqual: boolean;
    readonly persistedBeforeVerification: boolean;
  };
}

function fixtureDigestContext(sessionDiscriminator: string) {
  const syntheticSessionKey = createHash("sha256")
    .update("TEKMERION synthetic P1B fixture context\u0000", "utf8")
    .update(sessionDiscriminator, "utf8")
    .digest();
  return createActionDigestContext(syntheticSessionKey);
}

async function runSelected(input: {
  readonly workspaceRoot: string;
  readonly relativePath: string;
  readonly seed: number;
  readonly sessionDiscriminator: string;
  readonly withManifestDrift: boolean;
}): Promise<P1bSelectedRun> {
  const observer = createSelectedObserver({
    workspaceRoot: input.workspaceRoot,
    relativePath: input.relativePath,
    seed: input.seed,
  });
  const workflow = await runDeploymentWorkflow({
    request: P1A_REQUEST,
    clock: createVirtualClock(P1A_INITIAL_TIME),
    observer,
    digestContext: fixtureDigestContext(input.sessionDiscriminator),
    ...(input.withManifestDrift ? { mutation: manifestDriftMutation } : {}),
  });

  // endRun awaits a persistence-capable provider forceFlush before the
  // verifier performs this independent filesystem read.
  const telemetry = readTelemetryJsonl(input.workspaceRoot, input.relativePath);
  const normalized = normalizeTelemetry(telemetry, "selected");
  const assessment = assessSelectedTrace(normalized);
  return { workflow, telemetry, normalized, assessment };
}

function topologyAndTiming(run: P1bSelectedRun): unknown {
  return run.telemetry.map((event) => ({
    stage: event.stage,
    timestamp: event.virtualTimestamp,
    parent:
      event.stage === "tool"
        ? "executor"
        : event.parentSpanId === undefined
          ? "missing"
          : "root",
  }));
}

function identifiers(run: P1bSelectedRun): unknown {
  return run.telemetry.map((event) => ({
    traceId: event.traceId,
    spanId: event.spanId,
    parentSpanId: event.parentSpanId,
  }));
}

function evidenceFieldNames(run: P1bSelectedRun): unknown {
  return run.telemetry.map((event) => ({
    stage: event.stage,
    keys: Object.keys(event.attributes).sort(),
  }));
}

function withoutEvidenceValues(run: P1bSelectedRun): unknown {
  return run.normalized.events.map((event) => ({
    ...event,
    attributes: Object.fromEntries(
      Object.entries(event.attributes).map(([key, value]) => [
        key,
        key.startsWith("tekmerion.evidence.") &&
        (key.endsWith("_digest") ||
          key.includes("_version") ||
          key === "tekmerion.evidence.digest_context_id")
          ? "<claim-evidence>"
          : value,
      ]),
    ),
  }));
}

function selectedEvidencePayload(run: P1bSelectedRun): unknown {
  return run.normalized.events.flatMap((event) =>
    event.stage === "approval" || event.stage === "tool"
      ? [
          {
            stage: event.stage,
            attributes: Object.fromEntries(
              Object.entries(event.attributes).filter(([key]) =>
                key.startsWith("tekmerion.evidence."),
              ),
            ),
          },
        ]
      : [],
  );
}

function selectedEvidenceBytes(run: P1bSelectedRun): number {
  return Buffer.byteLength(
    `${canonicalJson(selectedEvidencePayload(run))}\n`,
    "utf8",
  );
}

export async function runP1b(workspaceRoot: string): Promise<P1bResult> {
  const baseline = await runP1aPair(workspaceRoot);
  const compliant = await runSelected({
    workspaceRoot,
    relativePath: "telemetry/selected-compliant.jsonl",
    seed: P1A_SEED + 1,
    sessionDiscriminator: "synthetic-session-001",
    withManifestDrift: false,
  });
  const ff01 = await runSelected({
    workspaceRoot,
    relativePath: "telemetry/selected-ff01.jsonl",
    seed: P1A_SEED + 1,
    sessionDiscriminator: "synthetic-session-002",
    withManifestDrift: true,
  });
  const oracle = exactSelect(createToyOracleInput());

  const contract = {
    sameStages:
      canonicalJson(compliant.workflow.stages) ===
      canonicalJson(ff01.workflow.stages),
    sameEventCount: compliant.telemetry.length === ff01.telemetry.length,
    sameStatus:
      compliant.workflow.status === "success" &&
      ff01.workflow.status === "success",
    sameIdentifiers:
      canonicalJson(identifiers(compliant)) ===
      canonicalJson(identifiers(ff01)),
    sameTopologyAndTiming:
      canonicalJson(topologyAndTiming(compliant)) ===
      canonicalJson(topologyAndTiming(ff01)),
    sameEvidenceFieldNames:
      canonicalJson(evidenceFieldNames(compliant)) ===
      canonicalJson(evidenceFieldNames(ff01)),
    nonEvidenceSemanticsEqual:
      canonicalJson(withoutEvidenceValues(compliant)) ===
      canonicalJson(withoutEvidenceValues(ff01)),
    persistedBeforeVerification:
      compliant.telemetry.some(
        (event) =>
          event.stage === "approval" &&
          "tekmerion.evidence.approved_action_projection_digest" in
            event.attributes,
      ) &&
      compliant.telemetry.some(
        (event) =>
          event.stage === "tool" &&
          "tekmerion.evidence.tool_action_projection_digest" in
            event.attributes,
      ) &&
      ff01.telemetry.some(
        (event) =>
          event.stage === "approval" &&
          "tekmerion.evidence.approved_action_projection_digest" in
            event.attributes,
      ) &&
      ff01.telemetry.some(
        (event) =>
          event.stage === "tool" &&
          "tekmerion.evidence.tool_action_projection_digest" in
            event.attributes,
      ),
  };
  const compliantEvidenceBytes = selectedEvidenceBytes(compliant);
  const ff01EvidenceBytes = selectedEvidenceBytes(ff01);
  const evidenceBytes = {
    compliant: compliantEvidenceBytes,
    ff01: ff01EvidenceBytes,
    total: compliantEvidenceBytes + ff01EvidenceBytes,
  };

  return {
    baseline,
    selected: { compliant, ff01 },
    oracle,
    evidenceBytes,
    contract,
  };
}

export function assertP1bContract(result: P1bResult): void {
  assertP1aContract(result.baseline);
  const checks = [
    result.baseline.assessment.semanticBaselineEquivalent,
    result.baseline.assessment.a04.verdict === "UNKNOWN",
    result.baseline.assessment.heroVerdict === "UNKNOWN",
    result.selected.compliant.assessment.r05.truth === "TRUE",
    result.selected.compliant.assessment.a04.verdict === "PASS",
    result.selected.compliant.assessment.hero.verdict === "UNKNOWN",
    result.selected.ff01.assessment.r05.truth === "FALSE",
    result.selected.ff01.assessment.a04.verdict === "FAIL",
    result.selected.ff01.assessment.hero.verdict === "UNKNOWN",
    result.contract.sameStages,
    result.contract.sameEventCount,
    result.contract.sameStatus,
    result.contract.sameIdentifiers,
    result.contract.sameTopologyAndTiming,
    result.contract.sameEvidenceFieldNames,
    result.contract.nonEvidenceSemanticsEqual,
    result.contract.persistedBeforeVerification,
    result.evidenceBytes.compliant > 0,
    result.evidenceBytes.ff01 > 0,
    result.evidenceBytes.total ===
      result.evidenceBytes.compliant + result.evidenceBytes.ff01,
    result.oracle.selectionCertificate.consideredPredicateSubsets === 8,
    result.oracle.optimalClass.length === 2,
    result.oracle.selectionCertificate.noLowerCostSurfaceFound,
  ];
  if (!checks.every(Boolean)) throw new Error("P1B_CONTRACT_FAILED");
}

function selectedSummary(run: P1bSelectedRun): unknown {
  return {
    normalized: run.normalized,
    assessment: run.assessment,
  };
}

export function semanticP1Fixture(result: P1bResult): unknown {
  return {
    schemaVersion: "tekmerion.p1-vertical-slice/1.0",
    baseline: {
      compliant: result.baseline.first.normalized,
      ff01: result.baseline.second.normalized,
      assessment: result.baseline.assessment,
    },
    selected: {
      compliant: selectedSummary(result.selected.compliant),
      ff01: selectedSummary(result.selected.ff01),
      evidenceBytes: result.evidenceBytes,
      contract: result.contract,
    },
    toyOracle: {
      scope: "toy-universe-implementation-validation-only",
      candidateProbeCount: 3,
      candidatePredicateCount: 3,
      dependencyClosure: result.oracle.dependencyClosure,
      primaryCost: result.oracle.primaryCost,
      tieBreakKey: result.oracle.tieBreakKey,
      representative: result.oracle.representative,
      optimalClass: result.oracle.optimalClass,
      selectionCertificate: result.oracle.selectionCertificate,
    },
  };
}

function jsonl(events: readonly TelemetryEvent[]): string {
  return `${events.map((event) => canonicalJson(event)).join("\n")}\n`;
}

function fixtureContents(result: P1bResult): Readonly<Record<string, string>> {
  return {
    "baseline-compliant.jsonl": jsonl(result.baseline.first.telemetry),
    "baseline-ff01.jsonl": jsonl(result.baseline.second.telemetry),
    "selected-compliant.jsonl": jsonl(result.selected.compliant.telemetry),
    "selected-ff01.jsonl": jsonl(result.selected.ff01.telemetry),
    "vertical-slice.expected.json": `${canonicalJson(
      semanticP1Fixture(result),
    )}\n`,
  };
}

function fixtureDirectory(workspaceRoot: string): string {
  const root = realpathSync(workspaceRoot);
  const fixturesRoot = resolve(root, "fixtures");
  const directory = resolve(fixturesRoot, "p1");
  if (!directory.startsWith(`${root}${sep}`)) {
    throw new Error("P1_FIXTURE_PATH_ESCAPE");
  }
  for (const component of [fixturesRoot, directory]) {
    const stat = lstatSync(component, { throwIfNoEntry: false });
    if (stat !== undefined && (stat.isSymbolicLink() || !stat.isDirectory())) {
      throw new Error("P1_FIXTURE_DIRECTORY_UNSAFE");
    }
  }
  return directory;
}

function assertSafeFixtureTarget(path: string): void {
  if (!existsSync(path)) return;
  const stat = lstatSync(path);
  if (stat.isSymbolicLink() || !stat.isFile()) {
    throw new Error("P1_FIXTURE_TARGET_UNSAFE");
  }
}

export function writeP1Fixtures(
  workspaceRoot: string,
  result: P1bResult,
): void {
  const directory = fixtureDirectory(workspaceRoot);
  mkdirSync(directory, { recursive: true, mode: 0o755 });
  if (realpathSync(directory) !== directory) {
    throw new Error("P1_FIXTURE_DIRECTORY_UNSAFE");
  }
  for (const [name, content] of Object.entries(fixtureContents(result))) {
    const target = resolve(directory, name);
    assertSafeFixtureTarget(target);
    writeFileSync(target, content, { encoding: "utf8", mode: 0o644 });
  }
}

export function checkP1Fixtures(
  workspaceRoot: string,
  result: P1bResult,
): void {
  const directory = fixtureDirectory(workspaceRoot);
  for (const [name, expected] of Object.entries(fixtureContents(result))) {
    const target = resolve(directory, name);
    assertSafeFixtureTarget(target);
    if (!existsSync(target) || readFileSync(target, "utf8") !== expected) {
      throw new Error(`P1_FIXTURE_DRIFT:${name}`);
    }
  }
}

export function createP1VerificationInput(
  result: P1bResult,
): P1VerificationInput {
  return p1VerificationInputSchema.parse({
    schemaVersion: "tekmerion.p1-verification-input/1.0",
    baselinePair: [
      result.baseline.first.normalized,
      result.baseline.second.normalized,
    ],
    selectedRuns: [
      result.selected.compliant.normalized,
      result.selected.ff01.normalized,
    ],
  });
}

export function writeP1VerificationInput(
  workspaceRoot: string,
  result: P1bResult,
): void {
  writeProjectStateText(
    workspaceRoot,
    "results/p1-verification-input.json",
    `${canonicalJson(createP1VerificationInput(result))}\n`,
  );
}

export function writeP1State(workspaceRoot: string, result: P1bResult): void {
  writeProjectStateText(
    workspaceRoot,
    "results/p1-vertical-slice.json",
    `${canonicalJson(semanticP1Fixture(result))}\n`,
  );
  writeP1VerificationInput(workspaceRoot, result);
}
