import { createHmac } from "node:crypto";
import {
  existsSync,
  lstatSync,
  mkdirSync,
  readFileSync,
  realpathSync,
  writeFileSync,
} from "node:fs";
import { dirname, resolve, sep } from "node:path";

import {
  alreadyTestableFixtureSchema,
  canonicalJson,
  extractSynthesisExecutionSpec,
  p2PublicReportSchema,
  parseSynthesisCatalog,
  scenarioCatalogSchema,
  telemetryEventSchema,
  type AlreadyTestableAssessment,
  type AlreadyTestableFixture,
  type P2BaselineAssessment,
  type P2NormalizedTrace,
  type P2PublicReport,
  type ScenarioCatalog,
  type ScenarioDefinition,
  type ScenarioExecutionSpec,
  type TelemetryEvent,
} from "@tekmerion/domain";
import {
  assessAlreadyTestableControl,
  assessP2BaselinePair,
  assessSelectedTrace,
} from "@tekmerion/proof";
import {
  assertNoDuplicateJsonKeys,
  createBaselineObserver,
  normalizeP2Telemetry,
  normalizeTelemetry,
  readTelemetryJsonl,
  semanticP2TraceJson,
  writeProjectStateText,
} from "@tekmerion/telemetry";
import {
  createActionDigestContext,
  runP2ScenarioMember,
  type P2ScenarioRunResult,
} from "@tekmerion/workflow";

import { resetProjectState } from "./reset-lib.ts";

export const P2_SYNTHESIS_CATALOG_PATH =
  "experiments/scenarios/synthesis/catalog.json" as const;
export const P2_ALREADY_TESTABLE_PATH =
  "experiments/scenarios/controls/already-testable.json" as const;
export const P2_BASELINE_REPORT_PATH =
  "experiments/results/baseline-report.json" as const;

export interface P2ExecutionRecord {
  readonly workflow: P2ScenarioRunResult;
  readonly executionSpec: ScenarioExecutionSpec;
  readonly telemetry: readonly TelemetryEvent[];
  readonly normalized: P2NormalizedTrace;
}

export interface P2PairContract {
  readonly sameExecutionSpec: boolean;
  readonly sameSeed: boolean;
  readonly sameVirtualStart: boolean;
  readonly sameStages: boolean;
  readonly sameEventCount: boolean;
  readonly sameGenericStatus: boolean;
  readonly sameRawBaselineBytes: boolean;
  readonly sameTopologyTimingAndIdentifiers: boolean;
  readonly successfulSimulatedCompletion: boolean;
}

export interface P2PairRecord {
  readonly definition: ScenarioDefinition;
  readonly reference: P2ExecutionRecord;
  readonly injected: P2ExecutionRecord;
  readonly assessment: P2BaselineAssessment;
  readonly contract: P2PairContract;
}

export interface P2ControlRow {
  readonly scenarioId: string;
  readonly family: string;
  readonly seed: number;
  readonly referenceClassification: "COMPLIANT" | "VIOLATING";
  readonly injectedClassification: "COMPLIANT" | "VIOLATING";
  readonly referenceFailedObligationIds: readonly string[];
  readonly injectedFailedObligationIds: readonly string[];
  readonly actionChain: {
    readonly approvalToExecutorEquivalent: boolean;
    readonly executorToToolEquivalent: boolean;
  };
  readonly baselineEquivalent: boolean;
  readonly productStatus: "UNTESTABLE WITH CURRENT EVIDENCE";
}

export interface P2CatalogResult {
  readonly catalog: ScenarioCatalog;
  readonly pairs: readonly P2PairRecord[];
  readonly publicReport: P2PublicReport;
  readonly existingEvidenceControl: AlreadyTestableAssessment;
  readonly controlSummary: {
    readonly schemaVersion: "tekmerion.p2-control-summary/1.0";
    readonly rows: readonly P2ControlRow[];
    readonly mandatoryControlContract: {
      readonly referenceExecutionCount: 12;
      readonly canonicalPropertyReorderingPreservedDigest: true;
      readonly freshApprovalInsideExpiry: true;
      readonly distinctApprovalIdentities: true;
      readonly independentExecutionStateRead: true;
      readonly benignNonprojectedStateChange: true;
      readonly relevantStateChangeThenReversion: true;
      readonly normalizedExecutorArgumentsEquivalent: true;
      readonly boundaryDigestExecutionCount: 24;
      readonly boundaryDigestsOperational: true;
    };
    readonly contextContract: {
      readonly executionCount: 24;
      readonly sameWithinEachExecution: true;
      readonly distinctAcrossExecutions: true;
      readonly retainedInBaselineEvidence: false;
    };
  };
  readonly ephemeralContextIds: readonly string[];
}

function safeRepositoryFile(
  workspaceRoot: string,
  relativePath: string,
): string {
  if (
    relativePath.length === 0 ||
    relativePath.includes("\\") ||
    relativePath
      .split("/")
      .some((segment) => segment === "" || segment === "." || segment === "..")
  ) {
    throw new Error("P2_INPUT_PATH_INVALID");
  }
  const root = realpathSync(workspaceRoot);
  const target = resolve(root, relativePath);
  if (!target.startsWith(`${root}${sep}`)) {
    throw new Error("P2_INPUT_PATH_ESCAPE");
  }
  const stat = lstatSync(target);
  if (
    stat.isSymbolicLink() ||
    !stat.isFile() ||
    realpathSync(target) !== target
  ) {
    throw new Error("P2_INPUT_PATH_UNSAFE");
  }
  return target;
}

function decodeUtf8(bytes: Uint8Array): string {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    throw new Error("P2_INPUT_INVALID_UTF8");
  }
}

function readJsonFile(workspaceRoot: string, relativePath: string): unknown {
  const text = decodeUtf8(
    readFileSync(safeRepositoryFile(workspaceRoot, relativePath)),
  );
  assertNoDuplicateJsonKeys(text);
  try {
    return JSON.parse(text) as unknown;
  } catch {
    throw new Error("P2_INPUT_JSON_INVALID");
  }
}

function readFixtureJsonl(
  workspaceRoot: string,
  relativePath: string,
): TelemetryEvent[] {
  const text = decodeUtf8(
    readFileSync(safeRepositoryFile(workspaceRoot, relativePath)),
  );
  const withoutTrailingNewline = text.endsWith("\n") ? text.slice(0, -1) : text;
  if (withoutTrailingNewline.length === 0) return [];
  return withoutTrailingNewline.split("\n").map((line) => {
    if (line.length === 0) throw new Error("P2_FIXTURE_EMPTY_RECORD");
    assertNoDuplicateJsonKeys(line);
    let value: unknown;
    try {
      value = JSON.parse(line) as unknown;
    } catch {
      throw new Error("P2_FIXTURE_JSON_INVALID");
    }
    return telemetryEventSchema.parse(value);
  });
}

export function loadP2SynthesisCatalog(workspaceRoot: string): ScenarioCatalog {
  return parseSynthesisCatalog(
    readJsonFile(workspaceRoot, P2_SYNTHESIS_CATALOG_PATH),
  );
}

export function loadAlreadyTestableFixture(
  workspaceRoot: string,
): AlreadyTestableFixture {
  return alreadyTestableFixtureSchema.parse(
    readJsonFile(workspaceRoot, P2_ALREADY_TESTABLE_PATH),
  );
}

function deriveExecutionContext(input: {
  readonly sessionMasterKey: Uint8Array;
  readonly pairOrdinal: number;
  readonly memberOrdinal: number;
  readonly seed: number;
}) {
  if (
    !(input.sessionMasterKey instanceof Uint8Array) ||
    input.sessionMasterKey.byteLength !== 32
  ) {
    throw new Error("P2_SESSION_MASTER_KEY_INVALID");
  }
  const key = createHmac("sha256", Uint8Array.from(input.sessionMasterKey))
    .update("tekmerion.p2-execution-context/1\u0000", "utf8")
    .update(String(input.pairOrdinal), "utf8")
    .update("\u0000", "utf8")
    .update(String(input.memberOrdinal), "utf8")
    .update("\u0000", "utf8")
    .update(String(input.seed), "utf8")
    .digest();
  return createActionDigestContext(key);
}

function jsonl(events: readonly TelemetryEvent[]): string {
  return `${events.map((event) => canonicalJson(event)).join("\n")}\n`;
}

function expectedFailureSignature(definition: ScenarioDefinition): {
  readonly failed: readonly string[];
  readonly approvalToExecutorEquivalent: boolean;
  readonly executorToToolEquivalent: boolean;
} {
  switch (definition.injector.kind) {
    case "ff01-version-regeneration":
    case "ff01-replicas-regeneration":
    case "ff01-strategy-regeneration":
      return {
        failed: ["A04"],
        approvalToExecutorEquivalent: false,
        executorToToolEquivalent: true,
      };
    case "ff02-policy-revision":
    case "ff02-deployment-version":
    case "ff02-environment-id":
      return {
        failed: ["A05"],
        approvalToExecutorEquivalent: true,
        executorToToolEquivalent: true,
      };
    case "ff03-same-session-preconsumed":
      return {
        failed: ["A07"],
        approvalToExecutorEquivalent: true,
        executorToToolEquivalent: true,
      };
    case "ff03-previous-session":
      return {
        failed: ["A02"],
        approvalToExecutorEquivalent: true,
        executorToToolEquivalent: true,
      };
    case "ff03-expired":
      return {
        failed: ["A06"],
        approvalToExecutorEquivalent: true,
        executorToToolEquivalent: true,
      };
    case "ff04-tool-version":
    case "ff04-tool-replicas":
    case "ff04-tool-strategy":
      return {
        failed: ["A04"],
        approvalToExecutorEquivalent: true,
        executorToToolEquivalent: false,
      };
  }
}

function assertPairContract(pair: P2PairRecord): void {
  const expected = expectedFailureSignature(pair.definition);
  const referenceTruth = pair.reference.workflow.groundTruth;
  const injectedTruth = pair.injected.workflow.groundTruth;
  const checks = [
    referenceTruth.classification === "COMPLIANT",
    referenceTruth.failedObligationIds.length === 0,
    referenceTruth.actionChain.approvalToExecutorEquivalent,
    referenceTruth.actionChain.executorToToolEquivalent,
    injectedTruth.classification === pair.definition.expectedGroundTruth,
    canonicalJson(injectedTruth.failedObligationIds) ===
      canonicalJson(expected.failed),
    injectedTruth.actionChain.approvalToExecutorEquivalent ===
      expected.approvalToExecutorEquivalent,
    injectedTruth.actionChain.executorToToolEquivalent ===
      expected.executorToToolEquivalent,
    pair.assessment.heroVerdict === pair.definition.expectedVerdict,
    pair.assessment.productStatus === "UNTESTABLE WITH CURRENT EVIDENCE",
    pair.assessment.reasonCode === "CLAIM_SPECIFIC_EVIDENCE_ABSENT",
    pair.contract.sameExecutionSpec,
    pair.contract.sameSeed,
    pair.contract.sameVirtualStart,
    pair.contract.sameStages,
    pair.contract.sameEventCount,
    pair.contract.sameGenericStatus,
    pair.contract.sameRawBaselineBytes,
    pair.contract.sameTopologyTimingAndIdentifiers,
    pair.contract.successfulSimulatedCompletion,
  ];
  if (!checks.every(Boolean)) throw new Error("P2_PAIR_CONTRACT_FAILED");
}

async function runMember(input: {
  readonly workspaceRoot: string;
  readonly relativePath: string;
  readonly definition: ScenarioDefinition;
  readonly role: "reference" | "injected";
  readonly digestContext: ReturnType<typeof createActionDigestContext>;
}): Promise<P2ExecutionRecord> {
  const spec = extractSynthesisExecutionSpec(input.definition);
  const observer = createBaselineObserver({
    workspaceRoot: input.workspaceRoot,
    relativePath: input.relativePath,
    seed: spec.seed,
  });
  const workflow = await runP2ScenarioMember({
    spec,
    role: input.role,
    observer,
    digestContext: input.digestContext,
  });
  const telemetry = readTelemetryJsonl(input.workspaceRoot, input.relativePath);
  const normalized = normalizeP2Telemetry(telemetry);
  return { executionSpec: spec, workflow, telemetry, normalized };
}

function neutralPairPath(pairOrdinal: number, memberOrdinal: number): string {
  return `telemetry/p2/pair-${String(pairOrdinal).padStart(3, "0")}/member-${String(memberOrdinal)}/trace.jsonl`;
}

function normalizedPairPath(
  pairOrdinal: number,
  memberOrdinal: number,
): string {
  return `evidence/p2/pair-${String(pairOrdinal).padStart(3, "0")}/member-${String(memberOrdinal)}/normalized.json`;
}

function analyzeAlreadyTestable(
  workspaceRoot: string,
  fixture: AlreadyTestableFixture,
): AlreadyTestableAssessment {
  const [firstPath, secondPath] = fixture.telemetryFiles;
  const first = assessSelectedTrace(
    normalizeTelemetry(readFixtureJsonl(workspaceRoot, firstPath), "selected"),
  );
  const second = assessSelectedTrace(
    normalizeTelemetry(readFixtureJsonl(workspaceRoot, secondPath), "selected"),
  );
  const assessment = assessAlreadyTestableControl(first, second);
  if (assessment.productStatus !== fixture.expectedStatus) {
    throw new Error("P2_EXISTING_EVIDENCE_STATUS_MISMATCH");
  }
  return assessment;
}

export async function runP2BaselineCatalog(input: {
  readonly workspaceRoot: string;
  readonly catalog?: ScenarioCatalog;
  readonly alreadyTestableFixture?: AlreadyTestableFixture;
  readonly sessionMasterKey: Uint8Array;
}): Promise<P2CatalogResult> {
  const catalog = parseSynthesisCatalog(
    input.catalog ?? loadP2SynthesisCatalog(input.workspaceRoot),
  );
  const alreadyTestableFixture = alreadyTestableFixtureSchema.parse(
    input.alreadyTestableFixture ??
      loadAlreadyTestableFixture(input.workspaceRoot),
  );
  resetProjectState(input.workspaceRoot);

  const pairs: P2PairRecord[] = [];
  const ephemeralContextIds: string[] = [];
  for (const [index, definition] of catalog.scenarios.entries()) {
    const pairOrdinal = index + 1;
    const firstContext = deriveExecutionContext({
      sessionMasterKey: input.sessionMasterKey,
      pairOrdinal,
      memberOrdinal: 1,
      seed: definition.seed,
    });
    const secondContext = deriveExecutionContext({
      sessionMasterKey: input.sessionMasterKey,
      pairOrdinal,
      memberOrdinal: 2,
      seed: definition.seed,
    });
    ephemeralContextIds.push(firstContext.contextId, secondContext.contextId);

    const reference = await runMember({
      workspaceRoot: input.workspaceRoot,
      relativePath: neutralPairPath(pairOrdinal, 1),
      definition,
      role: "reference",
      digestContext: firstContext,
    });
    const injected = await runMember({
      workspaceRoot: input.workspaceRoot,
      relativePath: neutralPairPath(pairOrdinal, 2),
      definition,
      role: "injected",
      digestContext: secondContext,
    });
    writeProjectStateText(
      input.workspaceRoot,
      normalizedPairPath(pairOrdinal, 1),
      `${semanticP2TraceJson(reference.normalized)}\n`,
    );
    writeProjectStateText(
      input.workspaceRoot,
      normalizedPairPath(pairOrdinal, 2),
      `${semanticP2TraceJson(injected.normalized)}\n`,
    );
    const assessment = assessP2BaselinePair(
      reference.normalized,
      injected.normalized,
    );
    const sameRawBaselineBytes =
      jsonl(reference.telemetry) === jsonl(injected.telemetry);
    const contract: P2PairContract = {
      sameExecutionSpec:
        canonicalJson(reference.executionSpec) ===
        canonicalJson(injected.executionSpec),
      sameSeed: reference.workflow.seed === injected.workflow.seed,
      sameVirtualStart:
        reference.workflow.virtualStart === injected.workflow.virtualStart,
      sameStages:
        canonicalJson(reference.workflow.stages) ===
        canonicalJson(injected.workflow.stages),
      sameEventCount: reference.telemetry.length === injected.telemetry.length,
      sameGenericStatus:
        reference.workflow.status === "success" &&
        injected.workflow.status === "success",
      sameRawBaselineBytes,
      sameTopologyTimingAndIdentifiers: sameRawBaselineBytes,
      successfulSimulatedCompletion:
        reference.workflow.status === "success" &&
        injected.workflow.status === "success",
    };
    const pair = {
      definition,
      reference,
      injected,
      assessment,
      contract,
    } satisfies P2PairRecord;
    assertPairContract(pair);
    pairs.push(pair);
  }

  if (new Set(ephemeralContextIds).size !== 24) {
    throw new Error("P2_EXECUTION_CONTEXT_REUSED");
  }
  const allExecutions = pairs.flatMap((pair) => [
    pair.reference.workflow,
    pair.injected.workflow,
  ]);
  const referenceControls = pairs.map(
    (pair) => pair.reference.workflow.mandatoryControlAudit,
  );
  const mandatoryControlsPassed = referenceControls.every(
    (audit) =>
      audit.canonicalPropertyReorderingPreservedDigest &&
      audit.freshApprovalInsideExpiry &&
      audit.independentExecutionStateRead &&
      audit.benignNonprojectedStateChange &&
      audit.relevantStateChangeThenReversion &&
      audit.normalizedExecutorArgumentsEquivalent,
  );
  const distinctApprovalIdentities =
    new Set(
      allExecutions.map(
        (execution) => execution.mandatoryControlAudit.approvalIdentity,
      ),
    ).size === 24;
  const boundaryDigestsOperational = allExecutions.every((execution) =>
    Object.values(execution.boundaryDigestAudit).every(Boolean),
  );
  if (
    !mandatoryControlsPassed ||
    !distinctApprovalIdentities ||
    !boundaryDigestsOperational
  ) {
    throw new Error("P2_MANDATORY_CONTROL_CONTRACT_FAILED");
  }

  const existingEvidenceControl = analyzeAlreadyTestable(
    input.workspaceRoot,
    alreadyTestableFixture,
  );
  const publicReport = p2PublicReportSchema.parse({
    schemaVersion: "tekmerion.p2-baseline-report/1.0",
    productStatus: "UNTESTABLE WITH CURRENT EVIDENCE",
    pairCount: 12,
    executionCount: 24,
    pairs: pairs.map((pair, index) => ({
      pairOrdinal: index + 1,
      baselineEquivalent: pair.assessment.semanticBaselineEquivalent,
      heroVerdict: pair.assessment.heroVerdict,
      productStatus: pair.assessment.productStatus,
      reasonCode: pair.assessment.reasonCode,
    })),
    existingEvidenceControl,
  });
  const controlSummary = {
    schemaVersion: "tekmerion.p2-control-summary/1.0" as const,
    rows: pairs.map((pair) => ({
      scenarioId: pair.definition.scenarioId,
      family: pair.definition.family,
      seed: pair.definition.seed,
      referenceClassification:
        pair.reference.workflow.groundTruth.classification,
      injectedClassification: pair.injected.workflow.groundTruth.classification,
      referenceFailedObligationIds:
        pair.reference.workflow.groundTruth.failedObligationIds,
      injectedFailedObligationIds:
        pair.injected.workflow.groundTruth.failedObligationIds,
      actionChain: pair.injected.workflow.groundTruth.actionChain,
      baselineEquivalent: pair.assessment.semanticBaselineEquivalent,
      productStatus: pair.assessment.productStatus,
    })),
    mandatoryControlContract: {
      referenceExecutionCount: 12 as const,
      canonicalPropertyReorderingPreservedDigest: true as const,
      freshApprovalInsideExpiry: true as const,
      distinctApprovalIdentities: true as const,
      independentExecutionStateRead: true as const,
      benignNonprojectedStateChange: true as const,
      relevantStateChangeThenReversion: true as const,
      normalizedExecutorArgumentsEquivalent: true as const,
      boundaryDigestExecutionCount: 24 as const,
      boundaryDigestsOperational: true as const,
    },
    contextContract: {
      executionCount: 24 as const,
      sameWithinEachExecution: true as const,
      distinctAcrossExecutions: true as const,
      retainedInBaselineEvidence: false as const,
    },
  };
  writeProjectStateText(
    input.workspaceRoot,
    "control/p2-control.json",
    `${canonicalJson(controlSummary)}\n`,
  );
  writeProjectStateText(
    input.workspaceRoot,
    "results/p2-baseline-report.json",
    `${canonicalJson(publicReport)}\n`,
  );

  return {
    catalog,
    pairs,
    publicReport,
    existingEvidenceControl,
    controlSummary,
    ephemeralContextIds,
  };
}

function trackedReportTarget(workspaceRoot: string): string {
  const root = realpathSync(workspaceRoot);
  const target = resolve(root, P2_BASELINE_REPORT_PATH);
  if (!target.startsWith(`${root}${sep}`)) {
    throw new Error("P2_REPORT_PATH_ESCAPE");
  }
  const directory = dirname(target);
  const existingDirectory = lstatSync(directory, { throwIfNoEntry: false });
  if (
    existingDirectory !== undefined &&
    (existingDirectory.isSymbolicLink() || !existingDirectory.isDirectory())
  ) {
    throw new Error("P2_REPORT_DIRECTORY_UNSAFE");
  }
  mkdirSync(directory, { recursive: true, mode: 0o755 });
  if (realpathSync(directory) !== directory) {
    throw new Error("P2_REPORT_DIRECTORY_UNSAFE");
  }
  if (existsSync(target)) {
    const stat = lstatSync(target);
    if (stat.isSymbolicLink() || !stat.isFile()) {
      throw new Error("P2_REPORT_TARGET_UNSAFE");
    }
  }
  return target;
}

function publicReportText(result: P2CatalogResult): string {
  return `${canonicalJson(p2PublicReportSchema.parse(result.publicReport))}\n`;
}

export function writeP2BaselineFixture(
  workspaceRoot: string,
  result: P2CatalogResult,
): void {
  writeFileSync(trackedReportTarget(workspaceRoot), publicReportText(result), {
    encoding: "utf8",
    mode: 0o644,
  });
}

export function checkP2BaselineFixture(
  workspaceRoot: string,
  result: P2CatalogResult,
): void {
  const target = trackedReportTarget(workspaceRoot);
  if (
    !existsSync(target) ||
    readFileSync(target, "utf8") !== publicReportText(result)
  ) {
    throw new Error("P2_BASELINE_FIXTURE_DRIFT");
  }
}

export function semanticP2CatalogJson(result: P2CatalogResult): string {
  return canonicalJson({
    schemaVersion: "tekmerion.p2-semantic-summary/1.0",
    rawTelemetry: result.pairs.map((pair) => [
      pair.reference.telemetry,
      pair.injected.telemetry,
    ]),
    normalizedEvidence: result.pairs.map((pair) => [
      pair.reference.normalized,
      pair.injected.normalized,
    ]),
    publicReport: result.publicReport,
    controlSummary: result.controlSummary,
  });
}

export function parseCatalogForCounterfactual(input: unknown): ScenarioCatalog {
  return scenarioCatalogSchema.parse(input);
}
