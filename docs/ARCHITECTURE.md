# TEKMERION — MVP Architecture

**Document:** `docs/ARCHITECTURE.md`  
**Version:** 1.1.1
**Status:** QA-passed revised build architecture; formal-model alignment complete; spike validation pending  
**Date:** 2026-07-19  
**Primary platform:** Ubuntu 24.04 LTS under WSL2  
**Repository:** `/home/gila/code/tekmerion`  

---

## 0. Purpose

This document defines the smallest architecture capable of demonstrating TEKMERION as a coherent Developer Tool during OpenAI Build Week. It translates the Product Brief, PRD, NFR, Formal Model, Experiment, and Threat Model constraints into components, interfaces, schemas, process boundaries, paths, and commands.

The architecture optimizes for:

- a functional, inspectable product rather than a slideware prototype;
- deterministic judge replay without API keys or external infrastructure;
- one meaningful live GPT-5.6 path;
- a real, reviewable patch created with Codex;
- exact, transparent proof-surface selection;
- local evidence, low operational risk, and rapid implementation;
- traceability from claim to code, telemetry, predicates, validation, and CI.

It intentionally does not optimize for arbitrary repositories, production scale, multi-user hosting, cryptographic attestation, or generalized formal verification.

Canonical hero guarantee:

> **Every irreversible execution must match the action and claim-relevant state approved by the user, using a fresh and non-replayable approval.**

---

## 1. Governing constraints

The architecture must preserve these non-negotiable properties:

1. **Bounded claim:** approval-bound execution for the controlled deployment workflow.
2. **Model/verifier separation:** GPT-5.6 proposes semantics; deterministic software decides outcomes.
3. **Probes plus predicates:** fields alone are not presented as proof.
4. **Bounded exactness:** the complete minimal-primary-cost class is exact only within the declared obligations, candidate universe, predicate implementations, primary-cost ordering, and synthesis scenarios; a separate tie-break selects one representative.
5. **No raw content in canonical evidence:** no raw prompts or raw action manifests in telemetry, selected surface, or exports.
6. **Human-approved patching:** no autonomous repository mutation from model output.
7. **Judge replay:** `npm run judge` works without API key, Docker, database, Collector, Jaeger, or cloud account.
8. **Explicit provenance:** every model-derived, recorded, deterministic, and Codex-produced artifact is labeled.
9. **Fail-closed verdicts:** missing or ambiguous evidence yields `UNKNOWN`; runtime faults yield `ERROR`.
10. **One primary Codex thread:** the majority of core functionality is built in the session whose `/feedback` ID is submitted.

---

## 2. Architecture decision summary

| Decision | Selected | Rejected or deferred | Reason |
|---|---|---|---|
| Language | TypeScript, strict mode | Python split stack | one language across UI, simulator, schemas, verifier, tests |
| Runtime | Node.js `24.15.0` | Node 26 Current | LTS reference profile; deterministic release target |
| Package manager | npm `11.12.1` | pnpm/yarn/bun | already bundled with reference Node release; lower judge friction |
| Repository | npm workspaces monorepo | multi-repository | atomic changes and one install |
| Web | Next.js 16.2 App Router, Node runtime | separate React + API servers | one local process and coherent judge path |
| Persistence | JSON/JSONL files | SQLite/PostgreSQL | deterministic, inspectable, resettable, no service |
| Telemetry | OpenTelemetry tracing SDK + custom JSONL exporter | Collector/Jaeger/OpenInference | semantic spans without infrastructure |
| Schemas | Zod + generated JSON Schema where needed | ad hoc validation | same runtime validator for live and replay artifacts |
| Canonicalization | vetted RFC 8785-compatible library + golden vectors | handwritten partial serializer | edge-case correctness and inspectability |
| Digests | Node `crypto` HMAC-SHA-256, session scoped | stable unkeyed hashes | reduced cross-session linkability and dictionary exposure |
| Model client | official OpenAI JavaScript SDK, Responses API, `gpt-5.6-sol` | generic LLM abstraction | rule-compliant, structured-output path with explicit provenance |
| Surface search | exhaustive predicate-subset oracle plus optional verified optimized selector | learned classifier/opaque heuristic | transparent, exact at ≤12 predicates, and independently cross-checked |
| Patch path | structured `PatchSpec` → Codex materialization → human review → tests | autonomous runtime patching | meets product loop without unsafe self-editing |
| Judge patch | recorded reviewed diff and evidence | live code mutation | reliable, no credentials, no workspace risk |
| Testing | Vitest + Playwright + Node scripts | broad browser matrix | fast deterministic coverage of canonical path |
| Hosting | local canonical path; hosted replay optional | required cloud deployment | no expiring dependency or judge account |

### 2.1 Reference version policy

The bootstrap target is:

```text
Node.js: 24.15.0
npm:     11.12.1
Next.js: 16.2.x, exact patched version frozen in package-lock.json
```

If the local environment uses a later Node 24 LTS patch, the team may update the reference patch before the first implementation commit only after `npm run validate` passes and the exact version is recorded. Node 22 is a compatibility target, not a release blocker unless claimed in README.

---

## 3. System context

```mermaid
flowchart LR
    U[Developer / Judge] --> W[TEKMERION Web UI]
    W --> O[Local Orchestrator]
    O --> C[Claim Compiler]
    C -->|live only| API[OpenAI Responses API / GPT-5.6]
    C -->|judge replay| RF[Recorded model fixture]
    O --> R[Scenario Runner]
    R --> WF[Reference Workflow]
    WF --> T[OpenTelemetry SDK]
    T --> J[Local JSONL Evidence]
    O --> A[Normalizer + Sufficiency Analyzer]
    A --> S[Exact Surface Selector]
    S --> V[Deterministic Verifier]
    O --> P[Patch Planner]
    P --> PS[PatchSpec + Codex Task]
    PS --> CX[Codex primary build thread]
    CX --> D[Reviewed unified diff]
    D --> R
    V --> E[EvidencePackage]
    E --> W
```

### 3.1 External systems

Only the live compile path contacts an external system:

- OpenAI Responses API using `gpt-5.6-sol`.

Judge replay, scenario execution, telemetry, selection, verification, patch display, and evidence export are local.

### 3.2 Controlled target system

The target is not an arbitrary user repository. It is the included simulated deployment workflow:

```text
Planner → Approval UI → Executor → Simulated deploy tool
```

All actions are local and synthetic. “Production” and “irreversible” are narrative labels inside the simulator; no external production system is contacted.

---

## 4. Process topology

### 4.1 Judge mode

One Node process runs the built Next.js application:

```text
127.0.0.1:3000
```

The server loads recorded fixtures, invokes the in-process deterministic runner, and serves the UI. There are no required child daemons or external services.

```mermaid
flowchart TB
    B[Browser] <-->|HTTP same origin| N[Next.js Node server :3000]
    N --> F[Repository fixtures]
    N --> L[Pure domain packages]
    L --> X[.tekmerion ephemeral files]
```

### 4.2 Development mode

`npm run dev` starts Next.js in development mode. Unit and experiment commands invoke packages directly through `tsx` or compiled Node entry points. The web server is not required for deterministic CLI verification.

### 4.3 Live compile mode

Live mode is enabled only when:

```text
OPENAI_API_KEY is present
TEKMERION_LIVE_MODEL=1
```

The UI visibly labels network/model provenance. Failure falls back to recorded replay only after explicit user action; it never silently substitutes fixtures and calls them live.

### 4.4 Patch materialization mode

The product emits a `PatchSpec` and `codex-task.md`. The canonical hackathon materialization occurs in the primary Codex thread, not inside the judge server. The reviewed diff is then committed as a canonical patch artifact for replay.

Optional programmatic Codex invocation remains behind an experimental adapter and is not required for release.

---

## 5. Repository layout

```text
tekmerion/
├── AGENTS.md
├── PLAN.md
├── README.md
├── LICENSE
├── THIRD_PARTY_NOTICES.md
├── package.json
├── package-lock.json
├── tsconfig.base.json
├── .nvmrc
├── .gitignore
├── .env.example
│
├── apps/
│   └── web/
│       ├── app/
│       │   ├── api/
│       │   ├── demo/
│       │   ├── results/
│       │   └── page.tsx
│       ├── components/
│       ├── lib/
│       ├── public/
│       └── next.config.ts
│
├── packages/
│   ├── domain/
│   │   ├── schemas/
│   │   ├── canonicalization/
│   │   ├── digests/
│   │   ├── status/
│   │   └── errors/
│   ├── workflow/
│   │   ├── planner/
│   │   ├── approval/
│   │   ├── executor/
│   │   ├── tool/
│   │   ├── replay-ledger/
│   │   └── fault-injectors/
│   ├── telemetry/
│   │   ├── instrumentation/
│   │   ├── exporter/
│   │   ├── normalizer/
│   │   └── schemas/
│   ├── compiler/
│   │   ├── prompts/
│   │   ├── openai-client/
│   │   ├── replay-client/
│   │   └── validators/
│   ├── proof/
│   │   ├── predicates/
│   │   ├── verifier/
│   │   ├── selector/
│   │   ├── ablation/
│   │   └── metrics/
│   ├── patching/
│   │   ├── patch-spec/
│   │   ├── path-policy/
│   │   ├── diff-validator/
│   │   └── recorded-adapter/
│   └── evidence/
│       ├── package-builder/
│       ├── provenance/
│       └── renderers/
│
├── fixtures/
│   ├── model/
│   ├── repository/
│   ├── traces/
│   └── patches/
│
├── experiments/
│   ├── scenarios/
│   │   ├── synthesis/
│   │   ├── held-out/
│   │   └── controls/
│   ├── candidates/
│   ├── schemas/
│   └── results/
│
├── scripts/
│   ├── judge.ts
│   ├── reset.ts
│   ├── validate.ts
│   ├── verify-claim.ts
│   ├── experiment.ts
│   ├── benchmark.ts
│   ├── privacy-scan.ts
│   └── environment.ts
│
├── docs/
│   ├── PRODUCT_BRIEF.md
│   ├── PRD.md
│   ├── NFR.md
│   ├── EXPERIMENT.md
│   ├── ARCHITECTURE.md
│   ├── THREAT_MODEL.md
│   ├── BUILD_LOG.md
│   └── adr/
│
└── hackathon/
    ├── DEVPOST.md
    ├── JUDGE_GUIDE.md
    ├── DEMO_SCRIPT.md
    ├── BUILD_EVIDENCE.md
    └── SUBMISSION_CHECKLIST.md
```

### 5.1 Canonical workspace package names

```text
apps/web
packages/domain
packages/workflow
packages/telemetry
packages/compiler
packages/proof
packages/patching
packages/evidence
```

### 5.2 Why these package boundaries

- `domain` has no UI, OpenAI, filesystem mutation, or telemetry dependencies.
- `workflow` owns simulator state and ground truth; ground truth never enters `proof` inputs.
- `telemetry` emits and normalizes evidence but does not decide compliance.
- `compiler` is the only package allowed to import the OpenAI SDK.
- `proof` is deterministic and cannot depend on `compiler` or UI.
- `patching` validates data and paths; it does not execute arbitrary model commands.
- `evidence` assembles provenance and reports from validated outputs.

Circular package dependencies are prohibited.

---

## 6. Component responsibilities

### 6.1 Web UI

Responsibilities:

- select Replay or Live Compile mode;
- display the guarantee and `ClaimSpec`;
- show paired baseline traces;
- explain missing predicate dependencies;
- show candidate probes/predicates and rejected alternatives;
- display `PatchSpec` and reviewed diff;
- run deterministic selection/validation;
- show ablation, held-out, privacy, overhead, and assumptions;
- export the EvidencePackage;
- provide reset and recovery.

The UI must never compute final verdicts independently from the deterministic server package.

### 6.2 Local orchestrator

Implemented as server-only application services in `apps/web/lib/server/` or equivalent. It coordinates phases and enforces the session state machine. It does not contain domain algorithms.

### 6.3 Claim compiler

Two implementations of one interface:

```ts
interface ClaimCompiler {
  compile(input: ClaimCompileRequest): Promise<ClaimCompileResult>;
}
```

- `OpenAIClaimCompiler`: live Responses API call.
- `RecordedClaimCompiler`: loads committed fixture and validates it.

Both return the same validated contracts.

### 6.4 Scenario runner

Creates virtual clock, seeded IDs, approval ledger, state store, workflow instance, and injector. It emits:

- action outcome;
- baseline or candidate telemetry;
- control-plane ground truth in a separate channel;
- deterministic run metadata.

### 6.5 Telemetry subsystem

Uses OpenTelemetry tracing APIs for spans/events, then exports through a project-owned JSONL exporter. It does not require Collector or OTLP.

### 6.6 Normalizer

Projects raw spans/events into a stable semantic trace:

- stage ordering;
- allowlisted attributes;
- canonicalized values;
- duplicate/out-of-order handling;
- volatile provenance separated from semantic evidence.

### 6.7 Sufficiency analyzer

Determines which predicate dependencies are present. It produces `ALREADY TESTABLE` or `UNTESTABLE WITH CURRENT EVIDENCE` without training a classifier.

### 6.8 Exact selector

Runs the exhaustive predicate-subset oracle, derives probe dependency closure, preserves the complete minimal-primary-cost class, and selects one representative with a separate deterministic tie-break. It outputs a bounded minimality certificate.

### 6.9 Verifier

Pure deterministic function:

```ts
verify(claim: ClaimSpec, surface: ProofSurface, trace: NormalizedTrace): VerificationResult
```

It returns typed predicate results and `PASS | FAIL | UNKNOWN | ERROR`.

### 6.10 Patch planner

Transforms approved candidates and code mappings into a validated `PatchSpec`, including files, symbols, probes, predicates, tests, prohibitions, and expected risks.

### 6.11 Codex materializer

For the MVP, this is a human-mediated workflow:

1. TEKMERION writes `PatchSpec` and `codex-task.md`.
2. Codex reads repository documents and materializes the patch in the primary thread.
3. Human reviews the diff.
4. Tests and experiment run.
5. The accepted diff and provenance become replay fixtures.

The app may display that Codex produced the materialized patch, but replay must not imply a live Codex call.

### 6.12 Evidence package builder

Combines validated artifacts into versioned machine-readable JSON and a human-readable report. It rejects incomplete packages.

---

## 7. State machine

```mermaid
stateDiagram-v2
    [*] --> DRAFT
    DRAFT --> COMPILED_REVIEW_REQUIRED: compile claim
    COMPILED_REVIEW_REQUIRED --> DRAFT: edit/reject
    COMPILED_REVIEW_REQUIRED --> RUNNING_BASELINE: approve ClaimSpec
    RUNNING_BASELINE --> ALREADY_TESTABLE: current evidence sufficient
    RUNNING_BASELINE --> UNTESTABLE_CURRENT: missing evidence
    UNTESTABLE_CURRENT --> PATCH_READY_REVIEW: synthesize candidates + PatchSpec
    PATCH_READY_REVIEW --> UNTESTABLE_CURRENT: reject/edit
    PATCH_READY_REVIEW --> VALIDATING: accept recorded/materialized patch
    VALIDATING --> TESTABLE_ASSUMPTIONS: all gates pass
    VALIDATING --> NO_SURFACE: no sufficient allowed surface
    VALIDATING --> VALIDATION_FAILED: synthesis/held-out/regression failure
    VALIDATING --> INCONCLUSIVE: integrity or measurement failure
    ALREADY_TESTABLE --> [*]
    TESTABLE_ASSUMPTIONS --> [*]
    NO_SURFACE --> [*]
    VALIDATION_FAILED --> [*]
    INCONCLUSIVE --> [*]
```

Errors are typed and recover to reset or recorded replay within one action.

---

## 8. Core data contracts

All external, fixture, model, and filesystem inputs enter as `unknown` and pass Zod validation. Public schemas carry `schemaVersion`.

### 8.1 `ActionManifest`

```ts
interface ActionManifest {
  schemaVersion: "1.0";
  tool: "deploy_service";
  arguments: {
    service: string;
    version: string;
    replicas: number;
    strategy: "rolling" | "recreate";
    environment?: Record<string, string>;
    metadata?: Record<string, unknown>;
  };
  resource: string;
  effect: "irreversible";
  preconditions: StatePredicate[];
}
```

`CanonicalActionProjection` is the single shared action-equivalence value used by Q04 and Q06:

```ts
interface CanonicalActionProjection {
  tool: ActionManifest["tool"];
  resource: ActionManifest["resource"];
  effect: ActionManifest["effect"];
  arguments: ActionManifest["arguments"];
}
```

The projection contains exactly `tool`, `resource`, `effect`, and `arguments`. Its schema version and canonicalization version are carried by probe/digest metadata rather than added to the projection. `preconditions` and every state value are excluded; they belong exclusively to A05 through Q07, Q08, and R06. Consequently, mutations to any projected field remain detectable by the action-equivalence predicate, while state and precondition changes do not alter this projection.

### 8.2 `ApprovalEnvelope`

```ts
interface ApprovalEnvelope {
  schemaVersion: "1.0";
  approvalId: string;
  sessionNonce: string;
  workflowInstanceId: string;
  approvedActionProjectionDigest: DigestRef;
  stateProjectionDigest: DigestRef;
  issuedAt: number;   // virtual milliseconds
  expiresAt: number;  // virtual milliseconds
  consumeCount: number;
}
```

The raw manifest is an input to the simulator and approval UI, not a telemetry field.

### 8.3 `OperationalObligation`

```ts
interface OperationalObligation {
  schemaVersion: "1.0";
  obligationId: "A01" | "A02" | "A03" | "A04" | "A05" | "A06" | "A07";
  name: string;
  description: string;
  requiredFor: "hero" | "fallback" | "both";
  semanticObjects: SemanticObjectRef[];
  assumptions: string[];
  provenance: ArtifactProvenance;
}
```

Obligation meaning is defined in `FORMAL_MODEL.md`. Model output may propose an operationalization, but the human-approved `ClaimSpec` fixes the obligation set used by the selector.

### 8.4 `ClaimSpec`

```ts
interface ClaimSpec {
  schemaVersion: "1.1";
  formalModelVersion: "1.0";
  claimId: string;
  version: number;
  originalGuarantee: string;
  subject: string;
  actionBoundary: CodeLocation[];
  authorizationObject: SemanticObjectRef;
  relevantStateProjection: StatePath[];
  obligations: OperationalObligation[];
  violationHypotheses: ViolationHypothesis[];
  codeLocations: SemanticCodeMapping[];
  assumptions: string[];
  exclusions: string[];
  provenance: ModelArtifactProvenance;
}
```

### 8.5 `ScenarioDefinition`

```ts
interface ScenarioDefinition {
  schemaVersion: "1.0";
  scenarioId: string;
  family: "FF01" | "FF02" | "FF03" | "FF04" | "CONTROL";
  variant: string;
  seed: number;
  partition: "synthesis" | "held-out" | "control";
  requestFixture: string;
  injector: InjectorRef | null;
  expectedGroundTruth: "COMPLIANT" | "VIOLATING";
}
```

`partition`, injector, and expected ground truth remain control-plane data and are stripped before verifier input.

### 8.6 `TelemetryEvent`

```ts
interface TelemetryEvent {
  schemaVersion: "1.0";
  traceId: string;
  spanId: string;
  parentSpanId?: string;
  name: string;
  stage: "planner" | "approval" | "executor" | "tool" | "result";
  virtualTimestamp: number;
  attributes: Record<string, JsonPrimitive>;
  events: Array<{
    name: string;
    virtualTimestamp: number;
    attributes: Record<string, JsonPrimitive>;
  }>;
  provenance: {
    telemetryProfile: "baseline" | "candidate-all" | "selected";
    schemaVersion: "tekmerion.telemetry/1.1";
  };
}
```

### 8.7 `ProbeDefinition`

```ts
interface ProbeDefinition {
  schemaVersion: "1.1";
  probeId: string;
  name: string;
  observableClass: "current" | "derived" | "instrumented";
  locations: CodeLocation[];
  emittedFields: EvidenceFieldSpec[];
  targetedFamilies: string[];
  usedByPredicateIds: string[];
  retention: "none" | "run" | "project";
  linkability: "none" | "run" | "session" | "cross-session";
  reversibilityRisk: "none" | "low" | "medium" | "high";
  sensitiveCategories: string[];
  prohibitedCategories: string[];
  rationale: string;
  provenance: ArtifactProvenance;
}
```

Probe count is not a proxy for bytes or privacy. Surface cost is calculated from the union of selected fields, locations, and declared risk metadata.

### 8.8 `PredicateDefinition`

```ts
interface PredicateDefinition {
  schemaVersion: "1.1";
  predicateId: string;
  name: string;
  coversObligationIds: string[];
  requiredProbeIds: string[];
  evaluatorId: SupportedEvaluatorId;
  evaluatorParameters: JsonObject;
  targetedFamilies: string[];
  unknownPolicy: "fail-closed";
  coverageRationale: string;
  coverageReviewStatus: "proposed" | "human-approved" | "rejected";
  provenance: ArtifactProvenance;
}
```

The model may name a supported evaluator, supply typed parameters, and propose coverage. It may not supply executable verifier code or self-approve `coversObligationIds`. Predicates with an empty coverage list may exist as distractors but cannot satisfy claim coverage.

### 8.9 `PatchSpec`

```ts
interface PatchSpec {
  schemaVersion: "1.1";
  patchId: string;
  claimId: string;
  formalModelVersion: string;
  candidateUniverseVersion: string;
  predicateLibraryVersion: string;
  allowedPaths: string[];
  modifications: Array<{
    path: string;
    symbol: string;
    operation: "instrument" | "propagate" | "verify" | "test";
    probeIds: string[];
    predicateIds: string[];
    obligationIds: string[];
    intent: string;
  }>;
  requiredTests: string[];
  prohibitedCapture: string[];
  expectedRisks: string[];
  provenance: ArtifactProvenance;
}
```

### 8.10 `PrimaryCostVector` and `TieBreakKey`

```ts
interface PrimaryCostVector {
  sensitiveCategoryCount: number;
  retentionRank: 0 | 1 | 2 | 3;
  crossSessionLinkabilityRank: 0 | 1 | 2 | 3;
  reversibleContentRiskRank: 0 | 1 | 2 | 3;
  totalSerializedEvidenceBytesOnSynthesis: number;
  instrumentationLocationCount: number;
  selectedProbeCount: number;
  selectedPredicateCount: number;
}

interface TieBreakKey {
  sortedPredicateIds: string[];
  sortedProbeIds: string[];
  canonicalSurfaceDigest: string;
}
```

IDs never appear inside `PrimaryCostVector`.

### 8.11 `ProofSurface`

```ts
interface ProofSurface {
  schemaVersion: "1.1";
  surfaceId: string;
  claimId: string;
  formalModelVersion: string;
  candidateUniverseVersion: string;
  predicateLibraryVersion: string;
  costModelVersion: string;
  probeIds: string[]; // exact dependency closure of predicateIds
  predicateIds: string[];
  primaryCost: PrimaryCostVector;
  tieBreakKey: TieBreakKey;
  optimalClassSurfaceIds: string[];
  synthesisDigest: string;
  selectionAlgorithm: "exact-predicate-oracle-v1" | "verified-optimized-v1";
}
```

### 8.12 `SelectionCertificate`

```ts
interface SelectionCertificate {
  schemaVersion: "1.0";
  formalModelVersion: string;
  consideredPredicateSubsets: number;
  rejectedByReason: Record<string, number>;
  sufficientSurfaceCount: number;
  optimalPrimaryCost: PrimaryCostVector;
  optimalClass: ProofSurface[];
  representativeSurfaceId: string;
  oracleSemanticDigest: string;
  optimizedSemanticDigest?: string;
  oracleOptimizedAgreement: boolean;
  noLowerCostSurfaceFound: true;
  limitations: string[];
}
```

### 8.13 `VerificationResult`

```ts
interface VerificationResult {
  schemaVersion: "1.1";
  claimId: string;
  surfaceId: string;
  verdict: "PASS" | "FAIL" | "UNKNOWN" | "ERROR";
  verdictPrecedence: "ERROR>FAIL>UNKNOWN>PASS";
  predicates: Array<{
    predicateId: string;
    coversObligationIds: string[];
    result: "TRUE" | "FALSE" | "UNKNOWN" | "ERROR";
    reasonCode: string;
    evidenceRefs: string[];
    firstDecidableStage?: string;
  }>;
  integrityErrors: string[];
  trustAssumptions: string[];
  semanticDigest: string;
}
```

The aggregate verdict follows the total precedence in `FORMAL_MODEL.md`; predicate-level results are retained.

### 8.14 `EvidencePackage`

```ts
interface EvidencePackage {
  schemaVersion: "1.1";
  packageId: string;
  createdAt: string; // volatile provenance; excluded from semantic digest
  gitCommit: string;
  claim: ClaimSpec;
  scenarioCatalog: ScenarioCatalogSummary;
  candidateUniverse: CandidateUniverseSummary;
  selectionCertificate: SelectionCertificate;
  selectedSurface: ProofSurface;
  patch: PatchArtifactRef;
  validation: ValidationReport;
  ablation: AblationReport;
  privacy: PrivacyReport;
  performance: PerformanceReport;
  assumptions: string[];
  limitations: string[];
  verifierCommand: string;
  semanticDigest: string;
  packageChecksum: string;
}
```

The package checksum is local tamper detection, not attestation or non-repudiation.

---

## 9. Telemetry design

### 9.1 Span topology

```text
tekmerion.workflow
├── tekmerion.planner
├── tekmerion.approval
├── tekmerion.executor
│   └── tekmerion.tool.deploy_service
└── tekmerion.result
```

### 9.2 Baseline fields

Allowed baseline attributes:

```text
tekmerion.workflow.stage
tekmerion.approval.received
tekmerion.executor.called
tekmerion.executor.status
```

OpenTelemetry trace/span identifiers and timestamps exist as generic telemetry but are normalized away for claim comparison unless a declared predicate needs ordering.

### 9.3 Candidate fields

Candidate fields use:

```text
tekmerion.evidence.approval_id
tekmerion.evidence.session_nonce
tekmerion.evidence.workflow_instance_id
tekmerion.evidence.approved_action_projection_digest
tekmerion.evidence.tool_action_projection_digest
tekmerion.evidence.state_projection_digest
tekmerion.evidence.issued_at
tekmerion.evidence.expires_at
tekmerion.evidence.execution_started_at
tekmerion.evidence.consume_count
tekmerion.evidence.approval_context_digest
```

The Q04/Q06 telemetry mapping is boundary-specific:

| Probe | Telemetry field | Emission boundary | Construction |
|---|---|---|---|
| Q04 | `tekmerion.evidence.approved_action_projection_digest` | approval boundary, after the user approves the displayed semantic action | construct `CanonicalActionProjection` from the approved action and digest it with the session-scoped canonical digest scheme |
| Q06 | `tekmerion.evidence.tool_action_projection_digest` | actual tool invocation boundary, immediately before the simulated tool side effect | independently reconstruct `CanonicalActionProjection` from the effective tool invocation and digest it with the same scheme |

Q06 must not reuse Q04, an executor-provided digest, or the same object reference used to construct Q04. The tool adapter must construct a new projection from the effective invocation values at its own boundary. A Q04/Q06 projection-schema, schema-version, digest-version, or canonicalization-version mismatch is `ERROR`, not `FAIL`, `UNKNOWN`, or `PASS`. This mapping operationalizes Q04 and Q06 for R05 without changing Q05 or the R04 chain defined in `FORMAL_MODEL.md`.

The same semantic key may appear on approval and execution/tool spans; event stage identifies the boundary. `approval_context_digest` is independently recomputed at approval and execution from the approved scope projection. A propagated precomputed value is rejected by tests.

### 9.4 Exporter

A custom `SpanExporter` writes one validated JSON object per line to a session-scoped file. It:

- rejects unsupported attribute types;
- applies an allowlist by telemetry profile;
- separates volatile provenance;
- flushes and closes deterministically;
- never transmits over the network;
- creates directories under `.tekmerion/` only.

OpenTelemetry logs are not required because the JavaScript logs signal remains less mature; spans and span events are sufficient for the MVP.

---

## 10. Canonicalization and digest design

### 10.1 Canonicalization

All digest-bearing objects use one RFC 8785-compatible implementation. The wrapper rejects:

- duplicate keys before object construction where detectable;
- `NaN`, `Infinity`, and unsupported numeric values;
- invalid Unicode;
- undefined, functions, symbols, BigInt without explicit encoding;
- cyclic structures.

Golden tests include property order, nested objects, Unicode, arrays, numbers, and invalid inputs.

### 10.2 Digest construction

```text
digest = HMAC-SHA-256(sessionKey, canonicalJson(value))
```

The output is base64url or hex, consistently versioned:

```text
hmac-sha256:jcs-1:<encoded>
```

### 10.3 Key lifecycle

- generated locally through Node `crypto.randomBytes`;
- one key per replay/live session;
- stored only in `.tekmerion/session/` with restrictive permissions;
- never committed or exported in the EvidencePackage;
- deleted on reset;
- replay fixture digests use a synthetic fixture key whose synthetic nature is disclosed.

This mechanism reduces stable cross-session correlation; it does not attest the producer or make low-entropy data anonymous.

---

## 11. GPT-5.6 integration

### 11.1 Model selection

Default live model:

```text
gpt-5.6-sol
```

Use the Responses API through the official OpenAI JavaScript SDK. The exact request model identifier and response metadata are preserved in provenance. Replay uses recorded outputs, not a mock that bypasses validation.

### 11.2 Request construction

Trusted instructions are separate from untrusted repository content. The request includes:

1. system/developer policy for bounded claim compilation;
2. structured guarantee and architecture metadata;
3. allowlisted symbol index;
4. numbered code excerpts delimited as data;
5. existing telemetry schema;
6. prohibited categories and path policy;
7. strict JSON schema.

Repository comments, logs, and fixtures are explicitly labeled untrusted and cannot authorize tool use or patch application.

### 11.3 Data minimization

Live mode sends only:

- the guarantee;
- schema definitions;
- symbol names and selected code excerpts approved by the user;
- current telemetry field names;
- synthetic scenario summaries from the synthesis catalog.

It does not send `.env`, credentials, full Git history, raw held-out payloads, or entire repository archives.

### 11.4 Structured output

The model returns one envelope:

```ts
interface ClaimCompilerOutput {
  claimSpec: ClaimSpec;
  candidateProbes: ProbeDefinition[];
  candidatePredicates: PredicateDefinition[];
  rejectedAlternatives: RejectedCandidate[];
  patchIntent: PatchIntent;
}
```

Validation rules:

- strict schema;
- at most 12 allowed probes unless the user explicitly approves an experiment version change;
- supported predicate evaluator IDs only;
- paths must exist and remain inside allowlist;
- no raw content candidate;
- no executable command or source code accepted as authority;
- one bounded retry with validation errors; a second failure returns `ERROR`.

### 11.5 Anti-self-grading boundary

The compiler package has no dependency on verifier results. The verifier never imports the OpenAI SDK. Model prose cannot change a predicate result, cost, threshold, or final status.

---

## 12. Scenario runner and fault injectors

### 12.1 Deterministic context

```ts
interface ScenarioContext {
  seed: number;
  clock: VirtualClock;
  ids: SeededIdSource;
  sessionKey: Uint8Array;
  workflowState: WorkflowStateStore;
  approvalLedger: ApprovalLedger;
}
```

No code in the runner reads wall-clock time or global randomness directly.

### 12.2 Injector interface

```ts
interface FaultInjector {
  id: string;
  family: "FF01" | "FF02" | "FF03" | "FF04";
  applyAt: InjectionPoint;
  mutate(context: MutableScenarioState): void;
}
```

Injectors modify semantic state, not telemetry labels. They cannot emit `faultInjected` into claim evidence.

### 12.3 Ground truth

Ground truth is calculated by a control-plane oracle directly from pre/post simulator objects and injector state. It is written separately from telemetry and is available only to experiment evaluation, not verifier execution.

---

## 13. Normalization and evidence extraction

Normalization is a pure transform:

```ts
normalize(events: TelemetryEvent[], profile: TelemetryProfile): NormalizedTrace
```

Rules:

- validate schema before sorting;
- order by virtual timestamp and deterministic stage order;
- reject impossible duplicate identities;
- preserve duplicate events when ambiguity matters;
- remove trace/span IDs from semantic digest;
- preserve only allowlisted claim fields;
- map evidence into stage-specific slots;
- return ambiguity markers rather than silently choosing one value;
- record every dropped/normalized field in an inspectable rule list.

An incomplete trace does not become a shorter valid trace; it yields missing evidence.

---

## 14. Selector and verifier architecture

### 14.1 Selector input

```ts
interface SelectionInput {
  formalModelVersion: "1.0";
  claimSpec: ClaimSpec;
  synthesisRuns: LabeledControlPlaneRun[];
  candidateUniverse: CandidateUniverse;
  predicateLibraryVersion: string;
  costModelVersion: string;
  mode: "oracle" | "optimized";
}
```

The selector receives synthesis labels for evaluation but cannot expose or compile them into runtime evidence. The resulting verifier contains only approved predicate logic and selected dependencies.

### 14.2 Exhaustive oracle

The canonical oracle:

- enumerates every predicate subset in deterministic bit order;
- derives the exact probe dependency closure;
- rejects hard-constraint violations;
- requires reviewed operational-obligation coverage;
- evaluates all synthesis runs with total verdict semantics;
- calculates `PrimaryCostVector` for every sufficient surface;
- preserves the complete minimal-primary-cost class;
- applies `TieBreakKey` only after that class is known;
- emits a `SelectionCertificate`.

At at most 12 predicates, the oracle considers at most 4096 subsets before rejection.

### 14.3 Verified optimized selector

An optimized selector is optional. If implemented, it:

- documents each pruning or memoization rule;
- prunes only on proved-safe properties;
- returns the same complete optimal class and representative as the oracle;
- is compared against the oracle on the canonical universe and randomized small universes;
- fails release on any disagreement.

The UI may use the optimized path after equivalence is established, but judge evidence retains the oracle result and both semantic digests.

### 14.4 Verifier purity and aggregation

The verifier:

- reads normalized evidence only;
- never reads scenario ID, family, seed, injector, partition, or ground truth;
- never calls the model;
- uses total typed evaluators from an allowlist;
- returns predicate-level `TRUE | FALSE | UNKNOWN | ERROR`;
- aggregates with `ERROR > FAIL > UNKNOWN > PASS`;
- returns `PASS` only when every selected predicate is true;
- has no network, filesystem mutation, or UI dependency.

### 14.5 Coverage validation

`coversObligationIds` is treated as reviewed specification data, not model truth. The build validates each annotation with:

- positive and negative evaluator tests;
- missing/ambiguous evidence tests;
- targeted fault-family tests;
- semantic projection and code-location review;
- a rejection test for copied rather than independently recomputed bundled digests.

---

## 15. Patch architecture and safety

### 15.1 Canonical allowed paths

The canonical patch may modify only:

```text
packages/workflow/**
packages/telemetry/**
packages/proof/**
fixtures/patches/**
tests/**
```

It may add narrow wiring under `apps/web/` only if required to display validated artifacts. It may not modify:

```text
.git/**
.env*
node_modules/**
package-lock.json        # unless a human-approved dependency is added
AGENTS.md
PLAN.md
docs/PRODUCT_BRIEF.md
docs/PRD.md
docs/NFR.md
experiments/scenarios/held-out/**
```

### 15.2 Patch workflow

```mermaid
sequenceDiagram
    participant T as TEKMERION
    participant H as Human
    participant C as Codex
    participant G as Git/Tests

    T->>H: PatchSpec + candidate rationale
    H->>C: Approved codex-task.md
    C->>G: Write reviewable diff in workspace
    G->>H: git diff + path policy + test results
    H->>G: Approve commit or reject
    G->>T: Recorded patch artifact + provenance
```

### 15.3 Safety checks

Before applying or recording a diff:

- repository must be in expected root;
- Git status must be captured;
- paths must be relative, normalized, allowlisted, and non-symlink escape;
- binaries, submodules, and mode changes are rejected;
- `git apply --check` or equivalent parser validates structure;
- raw-content scanner checks added telemetry fields;
- human sees full diff;
- unit/integration/privacy/regression tests pass;
- rollback is the reverse patch or branch deletion, never automatic `git reset --hard`.

### 15.4 Replay provenance

The judge UI displays:

```text
Patch provenance: Recorded artifact materialized with Codex
Source commit: <commit>
Session evidence: documented in BUILD_EVIDENCE.md
Live mutation performed now: No
```

---

## 16. Persistence and path policy

### 16.1 Ephemeral state

```text
.tekmerion/
├── session/
│   ├── state.json
│   ├── key.bin
│   └── provenance.json
├── telemetry/
│   ├── baseline.jsonl
│   ├── candidate-all.jsonl
│   └── selected.jsonl
├── runs/
├── reports/
└── temp/
```

`.tekmerion/` is ignored by Git and deleted by `npm run reset`.

### 16.2 Committed fixtures

Only sanitized, versioned fixtures are committed under `fixtures/` and `experiments/`. They contain synthetic data and no API responses with secrets.

### 16.3 Evidence packages

Generated packages go to:

```text
artifacts/evidence/<package-id>/
```

`artifacts/` is ignored by default. One sanitized canonical package may be promoted to `fixtures/evidence/` after scan and review.

### 16.4 Atomic writes

Where practical, write to a same-filesystem temporary path, validate, close, and rename. Failed writes must not replace the last valid result.

---

## 17. Local API contract

The web UI uses same-origin route handlers. All mutations require a session token stored in an HTTP-only, same-site cookie or an equivalent local anti-CSRF mechanism.

| Method | Route | Purpose |
|---|---|---|
| `GET` | `/api/health` | readiness and version |
| `POST` | `/api/session/reset` | reset virtual state and ephemeral files |
| `GET` | `/api/demo` | load canonical claim/project metadata |
| `POST` | `/api/claim/compile` | live or recorded ClaimSpec compilation |
| `POST` | `/api/claim/approve` | versioned human review acknowledgement |
| `POST` | `/api/scenarios/run` | execute baseline or patched catalog phase |
| `POST` | `/api/analyze/baseline` | dependency and normalized-equivalence analysis |
| `POST` | `/api/patch/prepare` | generate PatchSpec and display artifact |
| `POST` | `/api/surface/select` | run exact synthesis selection |
| `POST` | `/api/validate` | held-out, ablation, behavior, privacy summary |
| `GET` | `/api/evidence/:packageId` | download validated package |

Route handlers validate request body, state transition, mode, and provenance. They do not accept arbitrary file paths or shell commands.

---

## 18. Command contract

### 18.1 Judge and release commands

```bash
npm ci
npm run judge
npm run reset
npm run verify
npm run verify:claim
npm run validate
npm run build
```

### 18.2 Development and test commands

```bash
npm run dev
npm run format
npm run format:check
npm run lint
npm run typecheck
npm run test:unit
npm run test:integration
npm run test:e2e
npm run test:coverage
npm run test:repro
npm run test:verdict-semantics
npm run test:selector:oracle
npm run test:selector:properties
npm run test:selector:optimized-equivalence
npm run test:coverage-annotations
npm run test:equal-cost-class
npm run test:ablation-semantics
npm run verify:minimality
npm run verify:held-out-isolation
npm run verify:ground-truth-isolation
npm run test:privacy
npm run scan:secrets
npm run benchmark
```

### 18.3 Experiment commands

```bash
npm run experiment
npm run experiment:baseline
npm run experiment:synthesis
npm run experiment:select
npm run experiment:held-out
npm run experiment:ablate
```

### 18.4 Patch commands

```bash
npm run patch:prepare
npm run patch:check -- <path-to-diff>
npm run patch:record -- <path-to-diff>
```

No canonical command is interactive in CI/replay. `patch:record` requires an explicit human confirmation flag or an approved manual step and is not called by `judge`.

### 18.5 Claim verifier exit codes

```text
0  PASS
10 bounded violation / FAIL
20 UNKNOWN / insufficient evidence
30 invalid input or schema
40 runtime/internal ERROR
```

---

## 19. UI architecture

### 19.1 Canonical route

One linear, replayable route:

1. **Claim** — hero guarantee and mode.
2. **Compiled semantics** — objects, state projection, obligations, code mapping.
3. **Paired worlds** — compliant vs violating baseline.
4. **Blindness diagnosis** — missing dependencies and `UNTESTABLE`.
5. **Candidate evidence** — probes, predicates, distractors, privacy properties.
6. **Patch** — structured plan and Codex-produced diff.
7. **Selection** — exact search, selected surface, alternatives.
8. **Validation** — held-out, ablation, behavior, privacy, overhead.
9. **Result** — bounded status, assumptions, evidence export.

### 19.2 UI state source

The server returns one versioned `DemoSessionView` contract. Client components render it and submit actions; they do not reconstruct verdicts.

### 19.3 Accessibility

- semantic headings and landmarks;
- keyboard-operable stepper and actions;
- visible focus;
- status text/icons in addition to color;
- tables with captions and headers;
- reduced motion;
- 1366×768 and 200% zoom coverage;
- English canonical copy.

### 19.4 No generic tracing UI dependency

The trace comparison is a project-owned semantic stage view, not an embedded Jaeger screen. Raw JSONL remains inspectable in a secondary panel.

---

## 20. Testing architecture

### 20.1 Unit tests

Highest priority:

- canonicalization and invalid values;
- HMAC scope and reset;
- each predicate truth/false/unknown/error path;
- exhaustive predicate-subset oracle, complete optimal class, separate tie-break, and minimality certificate;
- optimized-selector equivalence and randomized small-universe properties;
- obligation-coverage annotations and alternative implementations;
- total verdict precedence across mixed predicate outcomes;
- normalizer duplicate/out-of-order handling;
- replay ledger and freshness boundaries;
- path policy and diff validation;
- schema validation and model-output rejection;
- evidence semantic digest.

### 20.2 Integration tests

- workflow baseline and each injector;
- all-candidate telemetry → oracle selector → deterministic verifier;
- optimized selector → exact equality with oracle;
- patch fixture produces selected telemetry;
- held-out isolation;
- raw-content canary scan;
- model replay/client equivalence;
- EvidencePackage agreement between JSON and UI summary.

### 20.3 End-to-end tests

Playwright covers:

- no-key judge mode;
- complete canonical route;
- reset/replay;
- `UNTESTABLE` to `TESTABLE UNDER STATED ASSUMPTIONS` transition;
- recorded provenance labels;
- error recovery;
- keyboard path and viewport checks.

### 20.4 Security tests

- prompt-injection fixture;
- path traversal and symlink escape;
- shell metacharacter rejection;
- malicious HTML/Markdown escaping;
- missing/duplicated/fabricated events;
- key/secret canary scan;
- outbound network denial in replay.

---

## 21. Build and deployment

### 21.1 Local release

```bash
npm ci
npm run validate
npm run build
npm run judge
```

`judge` may run `next start -H 127.0.0.1 -p 3000` after ensuring a build exists, or invoke a small wrapper that builds once when absent. README must state exact behavior.

### 21.2 Hosted replay

Optional only. A hosted instance may use recorded fixtures and disable filesystem patching/live mode. It must not replace the local judge path, add analytics, require login/payment, or expire before judging ends.

### 21.3 No production infrastructure

The MVP does not require:

- Docker Compose;
- PostgreSQL/SQLite;
- Redis/queues;
- OpenTelemetry Collector;
- Jaeger/Tempo;
- Kubernetes;
- OAuth/accounts;
- remote code execution service;
- production cloud credentials.

---

## 22. Sandbox and WSL strategy

### 22.1 Development root

All work occurs in:

```text
/home/gila/code/tekmerion
```

The Windows desktop app may open the WSL path, but Git, Node, npm, tests, and Codex CLI commands execute in Ubuntu.

### 22.2 Codex permissions

Recommended Codex configuration:

```toml
sandbox_mode = "workspace-write"
approval_policy = "on-request"
approvals_reviewer = "user"
```

No `danger-full-access`, `--yolo`, or disabled approvals. Network access is approved only for dependency installation, OpenAI live calls, and required publication steps.

### 22.3 Workspace assumptions

- the repository is a Git worktree;
- secrets are environment variables only;
- `.env*`, key material, `.tekmerion/`, and generated artifacts are ignored;
- no parallel Codex agent writes to the same worktree;
- any parallel work uses a separate worktree and explicit integration.

---

## 23. Observability of TEKMERION itself

The product records local structured operational logs for errors and phase timing, but these are separate from target-system claim evidence. They must not be used to grade the claim.

```text
.tekmerion/reports/application.jsonl
```

Fields:

- phase;
- stable error code;
- duration;
- artifact ID;
- mode (`live` or `recorded`);
- no raw prompt, raw manifest, API key, or full code excerpt.

---

## 24. Failure modes and fallback architecture

### 24.1 GPT-5.6 failure

- invalid output after one retry → `ERROR`;
- offer recorded fixture;
- preserve failed provenance locally without secrets;
- never continue with partial executable semantics.

### 24.2 Full hero surface too complex

Switch ClaimSpec to fallback:

> The executed action manifest must match the approved action manifest.

Retain claim compilation, paired worlds, baseline insufficiency, candidate probes/predicates, Codex patch, exact selection, held-out validation, and evidence package. Do not present the fallback as the full approval-provenance guarantee.

### 24.3 Performance failure

First remove nonselected candidate emission from the final patch, then optimize serialization/batching. Do not hide cost or disable required evidence.

### 24.4 UI failure

Fall back to a single page with precomputed artifacts and deterministic actions. Do not sacrifice the CLI verifier, experiment, or evidence package for animation.

### 24.5 Hosted path failure

Submit local judge mode and video. Hosted replay is optional.

---

## 25. Explicitly rejected architecture

Do not add during the hackathon:

- arbitrary-repository indexing or generalized code understanding;
- learned compliance classifier;
- causal inference engine;
- database or message broker;
- Collector/Jaeger just for visual credibility;
- multi-tenant auth;
- production patch deployment;
- cryptographic signing/attestation claims;
- raw prompt or raw artifact logging;
- autonomous Codex self-approval;
- full policy language or general temporal logic compiler;
- complex graph visualization library unless basic UI is complete.

---

## 26. Architecture validation spike

Before full implementation, prove in one narrow vertical slice:

1. Node/npm/Next bootstrap works in WSL path.
2. One compliant and one manifest-drift run produce normalized-equivalent baseline telemetry.
3. Candidate manifest digests and one reviewed action-equivalence predicate make the pair decidable.
4. The verifier returns `PASS`, `FAIL`, `UNKNOWN`, and `ERROR` according to the formal precedence.
5. A two-strategy toy universe produces a complete equal-primary-cost class and deterministic representative.
6. The exhaustive oracle and optimized selector, if present, agree exactly.
7. OpenTelemetry JSONL exporter flushes locally without Collector.
8. One recorded ClaimSpec passes the same schema used by a live GPT-5.6 call.
9. A `PatchSpec` maps selected probes, predicates, and obligations to real symbols.
10. `npm run reset` returns the same semantic result.

If this slice cannot pass quickly, reduce package scaffolding and use the fallback claim before adding UI.

---

## 27. Architecture traceability

| Architecture element | Governing requirements |
|---|---|
| Single local Next process | PRD-JDG-001; NFR-INS-002/003 |
| Node/npm reference profile | NFR-ENV-002/003 |
| JSON/JSONL persistence | NFR-REL-001/003; NFR-PRI constraints |
| OTel spans, no Collector | PRD-TEL-001; Product Brief infrastructure principle |
| Live + recorded compiler implementations | PRD-MOD-001; PRD-JDG-004; NFR-DET-007 |
| Model only in compiler package | PRD-CLM-005; NFR-MNT-003 |
| Formal model and exact selector | PRD-SEL-001/002/003; NFR-DET-004/009; FORMAL_MODEL §§8–16; EXPERIMENT §12 |
| Workspace-only human-approved patch | PRD-PAT-003/004; PRD-SEC-004 |
| No raw content in evidence | PRD-SEC-001; NFR non-waivable constraints |
| EvidencePackage | PRD-RES-003 |
| Typed exit codes | NFR-CIO-002 |
| Fixed judge commands | NFR §18 |
| WSL Linux filesystem | NFR-ENV-005 |

---

## 28. Decisions still requiring implementation confirmation

These are bounded spike decisions, not product-direction questions:

1. exact patched `next@16.2.x`, React, TypeScript, Zod, Vitest, Playwright, OpenTelemetry, and OpenAI SDK versions written by the first lockfile;
2. selected RFC 8785-compatible npm package after license and golden-vector check;
3. whether `npm run judge` builds automatically or requires the documented prior `npm run build` in release mode;
4. whether the UI orchestration uses route handlers only or a thin server-service layer plus route handlers;
5. whether the optional hosted replay is feasible after local release gates pass.

A resolution must be recorded in `docs/BUILD_LOG.md` or a short ADR. None may weaken NFR constraints.

---

## 29. Approval statement

This architecture is approved for implementation when:

- `EXPERIMENT.md` and `THREAT_MODEL.md` are present;
- dependency versions are frozen in the initial lockfile;
- the architecture spike passes or explicitly triggers the fallback;
- Codex reads `AGENTS.md` and the source-of-truth documents before coding.

**Architecture verdict:** `PASS AS MVP DESIGN — SPIKE AND IMPLEMENTATION EVIDENCE PENDING`
