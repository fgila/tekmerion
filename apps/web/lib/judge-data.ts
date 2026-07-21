import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const compilerPath = "fixtures/model/claim-compiler-reviewed.json";
const p1Path = "fixtures/p1/vertical-slice.expected.json";
const baselinePath = "experiments/results/baseline-report.json";
const catalogPath = "experiments/scenarios/synthesis/catalog.json";
const patchPath = "fixtures/patches/p1a-to-p1b-a04.patch";
const patchMetadataPath = "fixtures/patches/p1a-to-p1b-a04.json";

function repositoryRoot(): string {
  const candidates = [process.cwd(), path.resolve(process.cwd(), "..", "..")];
  const root = candidates.find((candidate) =>
    existsSync(path.resolve(candidate, compilerPath)),
  );
  if (root === undefined) throw new Error("JUDGE_REPOSITORY_ROOT_NOT_FOUND");
  return root;
}

function record(value: unknown, label: string): Record<string, unknown> {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    throw new Error(`JUDGE_INVALID_RECORD:${label}`);
  }
  return value as Record<string, unknown>;
}

function array(value: unknown, label: string): unknown[] {
  if (!Array.isArray(value)) throw new Error(`JUDGE_INVALID_ARRAY:${label}`);
  return value;
}

function string(value: unknown, label: string): string {
  if (typeof value !== "string")
    throw new Error(`JUDGE_INVALID_STRING:${label}`);
  return value;
}

function number(value: unknown, label: string): number {
  if (typeof value !== "number" || !Number.isInteger(value)) {
    throw new Error(`JUDGE_INVALID_NUMBER:${label}`);
  }
  return value;
}

function literal(value: unknown, expected: string, label: string): void {
  if (value !== expected) throw new Error(`JUDGE_LITERAL_MISMATCH:${label}`);
}

function readJson(root: string, relativePath: string): unknown {
  return JSON.parse(
    readFileSync(path.resolve(root, relativePath), "utf8"),
  ) as unknown;
}

function textList(value: unknown, label: string): string[] {
  return array(value, label).map((entry, index) =>
    string(entry, `${label}/${String(index)}`),
  );
}

function mapCandidate(entry: unknown, index: number) {
  const candidate = record(entry, `candidate/${String(index)}`);
  return {
    id: string(candidate.probeId ?? candidate.predicateId, "candidate/id"),
    purpose: string(
      candidate.semanticPurpose ?? candidate.deterministicSemantics,
      "candidate/purpose",
    ),
    obligations: textList(candidate.obligationIds, "candidate/obligations"),
    requiredProbeIds:
      candidate.requiredProbeIds === undefined
        ? []
        : textList(candidate.requiredProbeIds, "candidate/required-probes"),
    codeMappingIds:
      candidate.codeMappingIds === undefined
        ? []
        : textList(candidate.codeMappingIds, "candidate/code-mappings"),
  };
}

function mapCodeMapping(entry: unknown, index: number) {
  const mapping = record(entry, `mapping/${String(index)}`);
  return {
    id: string(mapping.mappingId, "mapping/id"),
    path: string(mapping.path, "mapping/path"),
    symbol: string(mapping.symbol, "mapping/symbol"),
    semanticRole: string(mapping.semanticRole, "mapping/semantic-role"),
    boundary: string(
      mapping.intendedInstrumentationBoundary,
      "mapping/boundary",
    ),
  };
}

function mapObligationMapping(entry: unknown, index: number) {
  const mapping = record(entry, `obligation-mapping/${String(index)}`);
  return {
    obligationId: string(mapping.obligationId, "obligation-mapping/id"),
    predicateIds: textList(
      mapping.predicateIds,
      "obligation-mapping/predicates",
    ),
  };
}

function mapRejectedAlternative(entry: unknown, index: number) {
  const alternative = record(entry, `rejected/${String(index)}`);
  return {
    id: string(alternative.alternativeId, "rejected/id"),
    description: string(alternative.description, "rejected/description"),
  };
}

function patchExcerpt(patchText: string): string {
  const lines = patchText.split("\n");
  const header = lines.slice(0, 6);
  const annotationIndex = lines.findIndex((line) =>
    line.includes("export const R05_COVERAGE_ANNOTATION"),
  );
  if (annotationIndex < 0) throw new Error("JUDGE_PATCH_EXCERPT_NOT_FOUND");
  return [
    ...header,
    "@@ recorded excerpt @@",
    ...lines.slice(annotationIndex, annotationIndex + 13),
  ].join("\n");
}

function traceRows(traceValue: unknown) {
  const trace = record(traceValue, "trace");
  literal(
    trace.schemaVersion,
    "tekmerion.normalized-trace/1.0",
    "trace/schema",
  );
  return array(trace.events, "trace/events").map((eventValue, index) => {
    const event = record(eventValue, `trace/events/${String(index)}`);
    const attributes = record(event.attributes, "trace/attributes");
    return {
      stage: string(event.stage, "trace/stage"),
      name: string(event.name, "trace/name"),
      fields: Object.entries(attributes)
        .sort(([left], [right]) => left.localeCompare(right, "en"))
        .map(([key, value]) => `${key}=${String(value)}`),
    };
  });
}

export interface JudgeReplayData {
  readonly guarantee: string;
  readonly compiler: {
    readonly probes: readonly ReturnType<typeof mapCandidate>[];
    readonly predicates: readonly ReturnType<typeof mapCandidate>[];
    readonly mappings: readonly ReturnType<typeof mapCodeMapping>[];
    readonly obligationMappings: readonly ReturnType<
      typeof mapObligationMapping
    >[];
    readonly rejectedAlternatives: readonly ReturnType<
      typeof mapRejectedAlternative
    >[];
    readonly requestedModel: string;
    readonly returnedModel: string;
    readonly responseId: string;
    readonly recordedStatus: string;
    readonly outputDigest: string;
  };
  readonly baseline: {
    readonly status: string;
    readonly a04: string;
    readonly compliant: readonly ReturnType<typeof traceRows>[number][];
    readonly ff01: readonly ReturnType<typeof traceRows>[number][];
  };
  readonly selected: {
    readonly compliantA04: string;
    readonly ff01A04: string;
    readonly hero: string;
    readonly compliantReason: string;
    readonly ff01Reason: string;
  };
  readonly selector: {
    readonly scope: string;
    readonly candidatePredicateCount: number;
    readonly candidateProbeCount: number;
    readonly consideredSubsets: number;
    readonly sufficientSurfaceCount: number;
    readonly optimalClassCount: number;
    readonly dependencyClosure: readonly string[];
    readonly representativePredicateIds: readonly string[];
    readonly representativeProbeIds: readonly string[];
  };
  readonly catalog: {
    readonly pairCount: number;
    readonly executionCount: number;
    readonly familyCounts: Readonly<Record<string, number>>;
    readonly status: string;
  };
  readonly patch: {
    readonly text: string;
    readonly excerpt: string;
    readonly checksum: string;
    readonly fromCommit: string;
    readonly toCommit: string;
    readonly paths: readonly string[];
    readonly filesChanged: number;
    readonly insertions: number;
    readonly deletions: number;
    readonly provenance: string;
  };
  readonly sources: {
    readonly compiler: string;
    readonly p1: string;
    readonly baseline: string;
    readonly catalog: string;
    readonly patch: string;
    readonly patchMetadata: string;
  };
}

export function loadJudgeReplayData(): JudgeReplayData {
  const root = repositoryRoot();
  const compiler = record(readJson(root, compilerPath), "compiler");
  literal(
    compiler.schemaVersion,
    "tekmerion.claim-compiler-output/1.1",
    "compiler/schema",
  );
  const provenance = record(compiler.provenance, "compiler/provenance");
  literal(provenance.mode, "recorded-reviewed", "compiler/mode");
  literal(provenance.reviewStatus, "human-reviewed", "compiler/review");
  literal(
    provenance.outputSemanticDigest,
    "sha256:2d8ae65a16dbe1c4063368f3cf7275d57b692ad66402c033a79bbdd03096d879",
    "compiler/output-digest",
  );
  const claimSpec = record(compiler.claimSpec, "compiler/claimSpec");
  const rejectedAlternatives = array(
    compiler.rejectedAlternatives,
    "compiler/rejectedAlternatives",
  ).map(mapRejectedAlternative);
  const obligationMappings = array(
    compiler.obligationMappings,
    "compiler/obligationMappings",
  ).map(mapObligationMapping);

  const p1 = record(readJson(root, p1Path), "p1");
  literal(p1.schemaVersion, "tekmerion.p1-vertical-slice/1.0", "p1/schema");
  const toyOracle = record(p1.toyOracle, "p1/toy-oracle");
  literal(
    toyOracle.scope,
    "toy-universe-implementation-validation-only",
    "p1/toy-oracle/scope",
  );
  const selectorCertificate = record(
    toyOracle.selectionCertificate,
    "p1/toy-oracle/certificate",
  );
  const candidatePredicateCount = number(
    toyOracle.candidatePredicateCount,
    "p1/toy-oracle/predicates",
  );
  const candidateProbeCount = number(
    toyOracle.candidateProbeCount,
    "p1/toy-oracle/probes",
  );
  const consideredSubsets = number(
    selectorCertificate.consideredPredicateSubsets,
    "p1/toy-oracle/subsets",
  );
  const sufficientSurfaceCount = number(
    selectorCertificate.sufficientSurfaceCount,
    "p1/toy-oracle/sufficient",
  );
  const optimalClass = array(
    selectorCertificate.optimalClass,
    "p1/toy-oracle/optimal-class",
  );
  if (
    candidatePredicateCount !== 3 ||
    candidateProbeCount !== 3 ||
    consideredSubsets !== 8 ||
    sufficientSurfaceCount !== 6 ||
    optimalClass.length !== 2
  ) {
    throw new Error("JUDGE_TOY_SELECTOR_COUNTS_MISMATCH");
  }
  const representative = record(
    toyOracle.representative,
    "p1/toy-oracle/representative",
  );
  const baseline = record(p1.baseline, "p1/baseline");
  const baselineAssessment = record(
    baseline.assessment,
    "p1/baseline/assessment",
  );
  const baselineA04 = record(baselineAssessment.a04, "p1/baseline/a04");
  literal(
    baselineAssessment.productStatus,
    "UNTESTABLE WITH CURRENT EVIDENCE",
    "p1/baseline/status",
  );
  literal(baselineA04.verdict, "UNKNOWN", "p1/baseline/a04/verdict");
  const compliantTrace = traceRows(baseline.compliant);
  const ff01Trace = traceRows(baseline.ff01);
  if (JSON.stringify(compliantTrace) !== JSON.stringify(ff01Trace)) {
    throw new Error("JUDGE_BASELINE_TRACES_NOT_EQUIVALENT");
  }
  const selected = record(p1.selected, "p1/selected");
  const selectedCompliant = record(selected.compliant, "p1/selected/compliant");
  const selectedFf01 = record(selected.ff01, "p1/selected/ff01");
  const compliantAssessment = record(
    selectedCompliant.assessment,
    "p1/selected/compliant/assessment",
  );
  const ff01Assessment = record(
    selectedFf01.assessment,
    "p1/selected/ff01/assessment",
  );
  const compliantA04 = record(
    compliantAssessment.a04,
    "selected/compliant/a04",
  );
  const ff01A04 = record(ff01Assessment.a04, "selected/ff01/a04");
  const compliantHero = record(
    compliantAssessment.hero,
    "selected/compliant/hero",
  );
  const ff01Hero = record(ff01Assessment.hero, "selected/ff01/hero");
  literal(compliantA04.verdict, "PASS", "selected/compliant/a04/verdict");
  literal(ff01A04.verdict, "FAIL", "selected/ff01/a04/verdict");
  literal(compliantHero.verdict, "UNKNOWN", "selected/compliant/hero/verdict");
  literal(ff01Hero.verdict, "UNKNOWN", "selected/ff01/hero/verdict");

  const publicReport = record(readJson(root, baselinePath), "baseline-report");
  literal(
    publicReport.schemaVersion,
    "tekmerion.p2-baseline-report/1.0",
    "baseline-report/schema",
  );
  literal(
    publicReport.productStatus,
    "UNTESTABLE WITH CURRENT EVIDENCE",
    "baseline-report/status",
  );
  const pairCount = number(publicReport.pairCount, "baseline-report/pairs");
  const executionCount = number(
    publicReport.executionCount,
    "baseline-report/executions",
  );
  if (pairCount !== 12 || executionCount !== 24) {
    throw new Error("JUDGE_BASELINE_CATALOG_COUNT_MISMATCH");
  }
  for (const [index, pairValue] of array(
    publicReport.pairs,
    "baseline-report/pairs",
  ).entries()) {
    const pair = record(pairValue, `baseline-report/pairs/${String(index)}`);
    literal(
      pair.productStatus,
      "UNTESTABLE WITH CURRENT EVIDENCE",
      "baseline-report/pair/status",
    );
  }

  const catalog = record(readJson(root, catalogPath), "catalog");
  literal(
    catalog.schemaVersion,
    "tekmerion.scenario-catalog/1.0",
    "catalog/schema",
  );
  const familyCounts: Record<string, number> = {
    FF01: 0,
    FF02: 0,
    FF03: 0,
    FF04: 0,
  };
  for (const [index, scenarioValue] of array(
    catalog.scenarios,
    "catalog/scenarios",
  ).entries()) {
    const scenario = record(
      scenarioValue,
      `catalog/scenarios/${String(index)}`,
    );
    const family = string(scenario.family, "catalog/family");
    if (!(family in familyCounts))
      throw new Error("JUDGE_UNKNOWN_FAULT_FAMILY");
    familyCounts[family] = (familyCounts[family] ?? 0) + 1;
  }
  if (Object.values(familyCounts).some((count) => count !== 3)) {
    throw new Error("JUDGE_FAULT_FAMILY_DISTRIBUTION_MISMATCH");
  }

  const patchText = readFileSync(path.resolve(root, patchPath), "utf8");
  const patchMetadata = record(readJson(root, patchMetadataPath), "patch");
  literal(
    patchMetadata.schemaVersion,
    "tekmerion.recorded-codex-patch/1.0",
    "patch/schema",
  );
  const checksum = `sha256:${createHash("sha256")
    .update(patchText, "utf8")
    .digest("hex")}`;
  literal(patchMetadata.diffSha256, checksum, "patch/checksum");
  const statistics = record(patchMetadata.lineStatistics, "patch/statistics");
  const patchProvenance = record(patchMetadata.provenance, "patch/provenance");
  literal(
    patchProvenance.materialization,
    "Codex-materialized",
    "patch/materialization",
  );
  literal(patchProvenance.reviewStatus, "human-reviewed", "patch/review");

  return {
    guarantee: string(claimSpec.originalGuarantee, "claim/guarantee"),
    compiler: {
      probes: array(compiler.candidateProbes, "compiler/probes").map(
        mapCandidate,
      ),
      predicates: array(
        compiler.candidatePredicates,
        "compiler/predicates",
      ).map(mapCandidate),
      mappings: array(compiler.codeMappings, "compiler/mappings").map(
        mapCodeMapping,
      ),
      obligationMappings,
      rejectedAlternatives,
      requestedModel: string(
        provenance.requestedModel,
        "compiler/requested-model",
      ),
      returnedModel: string(
        provenance.returnedModel,
        "compiler/returned-model",
      ),
      responseId: string(provenance.responseId, "compiler/response-id"),
      recordedStatus: "recorded-reviewed · human-reviewed",
      outputDigest: string(
        provenance.outputSemanticDigest,
        "compiler/output-digest",
      ),
    },
    baseline: {
      status: string(baselineAssessment.productStatus, "baseline/status"),
      a04: string(baselineA04.verdict, "baseline/a04"),
      compliant: compliantTrace,
      ff01: ff01Trace,
    },
    selected: {
      compliantA04: string(compliantA04.verdict, "selected/compliant/a04"),
      ff01A04: string(ff01A04.verdict, "selected/ff01/a04"),
      hero: string(compliantHero.verdict, "selected/hero"),
      compliantReason: string(
        compliantA04.reasonCode,
        "selected/compliant/reason",
      ),
      ff01Reason: string(ff01A04.reasonCode, "selected/ff01/reason"),
    },
    selector: {
      scope: string(toyOracle.scope, "selector/scope"),
      candidatePredicateCount,
      candidateProbeCount,
      consideredSubsets,
      sufficientSurfaceCount,
      optimalClassCount: optimalClass.length,
      dependencyClosure: textList(
        toyOracle.dependencyClosure,
        "selector/closure",
      ),
      representativePredicateIds: textList(
        representative.predicateIds,
        "selector/predicates",
      ),
      representativeProbeIds: textList(
        representative.probeIds,
        "selector/probes",
      ),
    },
    catalog: {
      pairCount,
      executionCount,
      familyCounts,
      status: string(publicReport.productStatus, "catalog/status"),
    },
    patch: {
      text: patchText,
      excerpt: patchExcerpt(patchText),
      checksum,
      fromCommit: string(patchMetadata.fromCommit, "patch/from"),
      toCommit: string(patchMetadata.toCommit, "patch/to"),
      paths: textList(patchMetadata.paths, "patch/paths"),
      filesChanged: number(statistics.filesChanged, "patch/files"),
      insertions: number(statistics.insertions, "patch/insertions"),
      deletions: number(statistics.deletions, "patch/deletions"),
      provenance: "Codex-materialized · human-reviewed",
    },
    sources: {
      compiler: compilerPath,
      p1: p1Path,
      baseline: baselinePath,
      catalog: catalogPath,
      patch: patchPath,
      patchMetadata: patchMetadataPath,
    },
  };
}
