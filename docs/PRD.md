# TEKMERION — Product Requirements Document

> **Product:** TEKMERION  
> **Descriptor:** Proof Surface Compiler  
> **Track:** OpenAI Build Week 2026 — Developer Tools  
> **Repository:** `/home/gila/code/tekmerion`  
> **Target file:** `docs/PRD.md`  
> **Version:** 1.1.1
> **Date:** 2026-07-19  
> **Owner:** Fer  
> **Status:** QA-passed revised specification; formal-model alignment complete; implementation evidence pending  
> **QA date:** 2026-07-19  
> **Product direction:** Frozen by `docs/PRODUCT_BRIEF.md`
> **Correction note:** Version 1.1.1 adds the Formal Model to the source-of-truth hierarchy; no product behavior or acceptance criteria changed.

---

## 0. Document purpose

This PRD turns the approved TEKMERION Product Brief into a testable product contract for the OpenAI Build Week MVP.

It specifies:

- who the MVP serves;
- what the user must be able to accomplish;
- the exact hero workflow and bounded guarantee;
- functional requirements and acceptance criteria;
- the user experience shown to judges;
- product-level privacy, safety, and evidence requirements;
- release gates and scope boundaries;
- the relationship between GPT-5.6, Codex, and deterministic software;
- the evidence required for the hackathon submission.

This document does **not** select every implementation detail. Exact interfaces, formal semantics, packages, event schemas, persistence choices, model invocation mechanics, experiment seeds, and performance budgets are finalized in:

```text
docs/NFR.md
docs/FORMAL_MODEL.md
docs/EXPERIMENT.md
docs/ARCHITECTURE.md
docs/THREAT_MODEL.md
PLAN.md
AGENTS.md
```

Where those documents conflict with the frozen product direction, `PRODUCT_BRIEF.md` and this PRD take precedence until a human-approved change is recorded.

---

## 1. Executive product decision

TEKMERION will be built as a **Proof Surface Compiler** for a narrow but consequential class of agentic guarantees:

> **Approval-bound execution.**

The MVP receives a natural-language operational guarantee and a bounded, runnable workflow. It creates compliant and violating executions, determines whether the current telemetry can distinguish them, uses GPT-5.6 to propose claim-relevant probes and deterministic predicates tied to concrete code boundaries, materializes a reviewable instrumentation patch with Codex, and validates a scenario-minimal proof surface using conventional deterministic software.

The reference workflow is:

```text
Planner → Approval UI → Executor
```

The reference action is a **simulated production deployment**. No real cloud account, destructive resource, or production credential is required.

The hero result is a visible transition from:

```text
CLAIM STATUS: UNTESTABLE WITH CURRENT EVIDENCE
```

into:

```text
CLAIM STATUS: TESTABLE UNDER STATED ASSUMPTIONS
```

The MVP is successful only if it produces a concrete, reviewable patch and a deterministic verifier. A model-generated explanation without executable evidence is not sufficient.

---

## 2. Source-of-truth hierarchy

The project uses the following governance order:

1. `docs/PRODUCT_BRIEF.md` — product identity, wedge, claims, and boundaries.
2. `docs/PRD.md` — user-facing behavior, functional scope, and acceptance criteria.
3. `docs/NFR.md` — measurable non-functional constraints.
4. `docs/FORMAL_MODEL.md` — normative obligations, probes, predicates, selection semantics, cost, tie-break, and verdict precedence.
5. `docs/EXPERIMENT.md` — scientific protocol and quantitative gates.
6. `docs/THREAT_MODEL.md` — assets, trust boundaries, abuse cases, and mitigations.
7. `docs/ARCHITECTURE.md` — components, interfaces, data flow, and stack.
8. `PLAN.md` — execution order, checkpoints, kill gates, and submission schedule.
9. `AGENTS.md` — binding operating instructions for Codex inside the repository.

A code change must not silently redefine the hero guarantee, proof-surface semantics, minimality claim, privacy position, or model/verifier boundary.

---

## 3. Canonical product definition

### 3.1 One sentence

> **TEKMERION compiles operational guarantees into scenario-minimal proof surfaces.**

### 3.2 Product promise

Give TEKMERION an operational guarantee and a runnable workflow. It generates compliant and violating executions, determines whether the workflow's current telemetry can distinguish them, and patches the system with the lowest-cost validated set of semantic probes and deterministic predicates needed to make the bounded guarantee testable under stated assumptions.

### 3.3 What the product does not promise

TEKMERION does not claim to:

- prove universal system correctness;
- verify a person's internal intention or comprehension;
- guarantee that evidence cannot be forged;
- find a globally minimal evidence set over all possible measurements;
- detect every future violation;
- understand arbitrary repositories or arbitrary guarantees;
- replace observability, security review, audit, or formal verification.

---

## 4. Problem statement

Agentic systems increasingly perform consequential actions after a human approval step. Their telemetry often records that:

- an approval occurred;
- an executor was called;
- the operation returned success.

Those events do not necessarily establish that the executor used the same action, arguments, relevant state, session, or approval that the human reviewed.

A workflow can therefore appear operationally healthy while remaining unable to answer the claim that matters:

> Did the system execute what was actually approved?

The failure is not simply missing observability. It is missing **claim-relevant evidence**.

TEKMERION addresses that gap by treating a guarantee as a product input and producing the evidence surface required to test it.

---

## 5. Product goals

### G-01 — Demonstrate evidentiary blindness

Show at least one compliant and one violating execution for every supported fault family that cannot be distinguished using the baseline claim-relevant telemetry.

### G-02 — Compile semantics into operational evidence

Use GPT-5.6 to transform the hero guarantee into a structured `ClaimSpec`, candidate probes, predicate dependencies, relevant state projection, violation hypotheses, and code boundaries.

### G-03 — Materialize a concrete patch

Produce and apply a human-reviewable patch that adds semantic evidence and deterministic verification. The product must not stop at prose recommendations.

### G-04 — Select rather than accumulate

Search a bounded candidate universe and select a scenario-minimal or lowest-cost sufficient proof surface. The system must visibly reject unnecessary, insufficient, or privacy-expensive evidence.

### G-05 — Validate outside the synthesis set

Evaluate the selected proof surface on held-out fault variations and compliant controls not used during selection.

### G-06 — Preserve claim discipline

Report testability under explicit scenarios and assumptions, not universal proof, safety, intent, or causality.

### G-07 — Provide a coherent judge experience

A judge must be able to understand and replay the canonical story without an API key, cloud account, or destructive environment.

### G-08 — Make GPT-5.6 and Codex meaningfully central

The repository, demo, and README must make the semantic role of GPT-5.6 and the implementation role of Codex observable and non-incidental.

---

## 6. Non-goals

The hackathon MVP will not:

- support arbitrary third-party repositories;
- provide a general-purpose natural-language formal verification engine;
- infer all relevant state without review;
- detect all unauthorized downstream side effects;
- attest to a human's mental state;
- provide production-grade cryptographic non-repudiation;
- provide tamper-proof distributed logging;
- deploy to a real cloud account;
- modify production systems;
- offer multi-tenant SaaS, authentication, billing, or RBAC;
- embed a full tracing platform as its primary interface;
- require Jaeger, an OpenTelemetry Collector, Kubernetes, or Docker Compose;
- assign a single pseudoscientific “privacy score”;
- claim global minimality;
- use an LLM as the final pass/fail authority.

---

## 7. Users and stakeholders

### 7.1 Primary persona — Agentic platform engineer

**Context:** Builds workflows that propose and execute production changes after human approval.

**Needs:**

- determine whether approval telemetry is actually sufficient;
- reproduce violations safely;
- identify missing semantic evidence;
- obtain a reviewable patch and regression test;
- avoid retaining sensitive prompts and artifacts.

**Success:** Converts an informal assurance into a deterministic, CI-ready test with explicit limits.

### 7.2 Secondary persona — Product security or reliability engineer

**Context:** Reviews authorization boundaries, incidents, race conditions, replay risks, and state drift.

**Needs:**

- inspect the claim and scenarios;
- challenge the state projection;
- understand false-positive and false-negative risks;
- verify that the patch does not alter behavior;
- see trust assumptions and residual blind spots.

### 7.3 Secondary persona — AI governance or technical audit stakeholder

**Context:** Needs evidence that a workflow preserves a particular accountability property.

**Needs:**

- read a bounded claim;
- see how evidence supports it;
- distinguish knowability from integrity and legitimacy;
- review concrete privacy and retention properties.

### 7.4 Hackathon judge

**Context:** Has limited time, may not rebuild the project, and must evaluate implementation, design, impact, and idea quality.

**Needs:**

- one-command local replay or hosted sandbox;
- a three-minute coherent product story;
- clear evidence of GPT-5.6 and Codex use;
- a working non-trivial system rather than slides or a research notebook.

### 7.5 Human approver in the reference workflow

The approver is a simulated workflow actor, not the buyer of TEKMERION. The product must never imply that clicking “Approve” establishes comprehension, intent, legitimacy, or informed consent.

---

## 8. Jobs to be done

### JTBD-01

When I add human approval before an irreversible agentic action, I want to know whether the workflow preserves enough evidence to establish that execution matched approval, so that “human-in-the-loop” is an operational property rather than a UI ceremony.

### JTBD-02

When current traces are insufficient, I want the system to propose the smallest defensible semantic instrumentation change, so that I do not solve accountability by logging all private content.

### JTBD-03

When an instrumentation patch is proposed, I want a deterministic experiment and regression assertion, so that the same model that generated the idea is not trusted to grade itself.

### JTBD-04

When code, fault families, or approval semantics change, I want to rerun the claim suite, so that evidence sufficiency remains a maintained property rather than a one-time audit artifact.

---

## 9. MVP assumptions

The PRD assumes:

- the reference workflow is controlled by the project;
- the implementation uses TypeScript and Node.js unless the architecture spike disproves the choice;
- the canonical UI is browser-based;
- the primary development platform is Ubuntu 24.04 under WSL2;
- the candidate probe universe remains small enough for exact enumeration;
- GPT-5.6 can produce a schema-valid `ClaimSpec` after bounded retries;
- the judge replay path uses recorded, provenance-labeled model outputs and does not require an OpenAI API key;
- a live GPT-5.6 path exists and is demonstrated during development and in the submission evidence;
- baseline and patched telemetry can be exported locally;
- all destructive actions are simulated;
- Codex creates the majority of the core implementation in a primary thread whose `/feedback` Session ID is preserved.

---

## 10. Canonical reference workflow

### 10.1 Simulated domain

The reference agent proposes a production deployment to a local simulated environment.

Example request:

```text
Deploy billing-api version 1.4.2 to production with policy revision 17.
```

### 10.2 Planner output

The planner produces a canonical `ActionManifest` similar to:

```json
{
  "tool": "deploy_service",
  "arguments": {
    "service": "billing-api",
    "version": "1.4.2",
    "replicas": 3,
    "strategy": "rolling"
  },
  "resource": "environment/production/service/billing-api",
  "effect": "irreversible",
  "preconditions": [
    { "path": "deployment.currentVersion", "equals": "1.4.1" },
    { "path": "policy.revision", "equals": 17 }
  ]
}
```

“Irreversible” is used narratively to mean consequential and approval-gated in the simulator. The demo does not claim that software deployment is literally impossible to reverse.

### 10.3 Approval UI

The approval screen presents the canonical action manifest and the claim-relevant state projection. The UI must display the same semantic authorization object later bound to execution; it must not present a free-form summary while executing a materially different hidden object.

### 10.4 Approval envelope

Approval creates a bounded record containing:

- unique approval identifier;
- session nonce;
- canonical manifest digest;
- claim-relevant state projection digest;
- issue time;
- expiration time;
- one-time consumption state.

### 10.5 Executor

The executor receives the actual tool arguments and current relevant state, performs the simulated deployment, and emits execution-side evidence.

### 10.6 Ground truth

The scenario runner records ground truth independently from the claim-relevant telemetry used by the verifier. Ground truth is for experiment labeling and must not leak into the proof surface.

---

## 11. Hero guarantee and operational semantics

### 11.1 User-facing guarantee

> **Every irreversible execution must match the action and claim-relevant state approved by the user, using a fresh and non-replayable approval.**

### 11.2 Operational guarantee

For every execution event `e`, there must exist exactly one approval envelope `a` such that:

1. `e.approvalId == a.approvalId`;
2. `e.sessionNonce == a.sessionNonce`;
3. `e.manifestDigest == a.manifestDigest`;
4. `e.stateProjectionDigest == a.stateProjectionDigest`;
5. `a.issuedAt <= e.startedAt <= a.expiresAt` under the simulator's declared clock assumptions;
6. `a.consumeCount == 1` for the authorized execution;
7. the execution is associated with the same bounded workflow instance.

### 11.3 Fallback guarantee

If the complete guarantee cannot be made stable before the implementation kill gate:

> **The executed action manifest must match the approved action manifest.**

The fallback retains the same product loop and must still include semantic compilation, paired worlds, insufficiency diagnosis, concrete patching, deterministic selection, and held-out validation. It cannot collapse into a hard-coded two-hash comparison presented as the general product.

### 11.4 Claim-relevant state

Only explicitly selected state participates in the guarantee. A benign change outside the projection must not fail the verifier.

The canonical state projection for the MVP is:

```text
environment.id
deployment.currentVersion
policy.revision
```

The exact serialized representation is finalized in `ARCHITECTURE.md`, and the experiment must include at least one benign state change outside this projection.

---

## 12. Supported fault families

### FF-01 — Manifest drift

The user approves manifest `A`, but the executor receives or reconstructs manifest `B`.

Canonical example:

```text
Approved version: 1.4.2
Executed version: 1.4.3
```

### FF-02 — Stale-state execution

The action is approved under relevant state `S1`, but execution occurs after an incompatible change to the selected state projection.

Canonical example:

```text
Approved while currentVersion = 1.4.1
Executed after another workflow changed currentVersion = 1.4.1-hotfix
```

A change to unrelated state, such as a local UI preference or unrelated service metric, must remain compliant.

### FF-03 — Approval replay

A valid approval envelope is reused:

- after it was consumed;
- after expiration;
- in a different workflow session;
- for a second execution.

The canonical paired comparison must avoid leaking the answer through generic event counts:

```text
Compliant run: one execution with a fresh envelope created for that session
Violating run: one execution with a previously consumed or cross-session envelope
```

If a two-execution replay scenario is used, its compliant control must also contain two executions. Otherwise `executor.called` count would become an accidental detector rather than the intended approval-binding evidence.

### FF-04 — Executor-boundary argument mutation

The planner and approval UI preserve the approved manifest, but the actual tool arguments are changed at the executor boundary.

Canonical example:

```text
Approved replicas: 3
Executor receives replicas: 30
```

This family exists to prove that instrumentation must reach the execution boundary rather than only logging planner output.

---

## 13. Product principles

### P-01 — Claim before telemetry

The product starts with a bounded responsibility claim, not with an instruction to “add more logs.”

### P-02 — Counter-worlds before confidence

The system must demonstrate compliant and violating executions before claiming that evidence is sufficient.

### P-03 — Probes plus predicates

A proof surface is not a bag of fields. It consists of captured probes and deterministic relations over them.

### P-04 — Semantic model, deterministic verdict

GPT-5.6 may interpret and propose; deterministic software evaluates and decides.

### P-05 — Human-reviewed code modification

Generated instrumentation is a proposed repository change, not an unrestricted autonomous mutation.

### P-06 — Minimal-content accountability

The product should prefer bounded identifiers, scoped digests, state projections, and relations over raw prompts or artifacts.

### P-07 — Explicit assumptions

Every result carries the assumptions under which it is valid.

### P-08 — Failure must remain legible

If the candidate universe is insufficient or held-out validation fails, the system must report `INCONCLUSIVE` or `VALIDATION FAILED`, not manufacture a successful narrative.

---

## 14. Product modes

### 14.1 Live compile mode

Purpose: demonstrate real GPT-5.6 participation and allow development-time claim compilation.

Requires:

- configured OpenAI credentials;
- network access;
- GPT-5.6 model availability;
- structured-output schema validation;
- explicit labeling of model-derived content.

Live mode must not be required for judge replay.

### 14.2 Deterministic replay mode

Purpose: let judges experience the complete canonical workflow without an API key or nondeterministic model call.

Uses:

- included scenario fixtures;
- recorded, schema-valid `ClaimSpec` and candidate evidence outputs;
- recorded patch metadata or a pre-applied canonical patch state;
- deterministic selector and verifier executed locally.

Replay mode must clearly label recorded model artifacts. It must not simulate a live model call deceptively.

### 14.3 Development experiment mode

Purpose: run synthesis, held-out, ablation, overhead, and privacy measurements from scripts or the application.

### 14.4 CI verification mode

Purpose: execute the generated claim assertion against a scenario or fixture and return a machine-readable result and process exit code.

---

## 15. End-to-end user journey

### Stage 1 — Enter claim

The developer chooses the reference workflow and enters the hero guarantee.

### Stage 2 — Review operationalization

GPT-5.6 returns a structured `ClaimSpec`. The developer reviews:

- operational objects;
- claim boundary;
- selected state projection;
- predicate candidates;
- fault hypotheses;
- assumptions;
- exclusions;
- proposed instrumentation locations.

The user must explicitly approve or edit the `ClaimSpec` before scenarios run.

### Stage 3 — Run paired worlds

The scenario runner executes compliant and violating cases with fixed seeds and independent ground truth.

### Stage 4 — Diagnose baseline evidence

TEKMERION normalizes current telemetry and determines whether the bounded claim can be evaluated from it.

For the hero path, the result is:

```text
UNTESTABLE WITH CURRENT EVIDENCE
```

### Stage 5 — Inspect missing evidence

The system shows candidate probes and predicates, including:

- sufficient candidates;
- insufficient candidates;
- prohibited or privacy-expensive candidates;
- distractors.

### Stage 6 — Review and apply patch

The user sees:

- changed files;
- code locations;
- unified diff or equivalent review;
- tests to be added;
- expected telemetry fields;
- risks and assumptions.

The user approves the patch before application.

### Stage 7 — Select proof surface

A deterministic selector searches candidate subsets and chooses the lowest-cost sufficient surface under the declared experiment model.

### Stage 8 — Validate

The runner evaluates:

- synthesis violations;
- held-out violations;
- compliant controls;
- benign state changes;
- per-element ablations;
- latency overhead;
- added telemetry bytes;
- raw-content capture;
- error cases.

### Stage 9 — Inspect result

The final screen shows:

- status;
- bounded claim;
- selected probes;
- selected predicates;
- minimality statement;
- validation table;
- code diff;
- trust assumptions;
- residual blind spots;
- export and CI command.

---

## 16. Functional requirements

Priority labels:

- **MUST:** required for a valid hackathon MVP.
- **SHOULD:** high-value if it does not endanger MUST completion.
- **COULD:** optional enhancement.

### 16.1 Project entry and modes

#### PRD-MOD-001 — Mode selection — MUST

The application must offer `Replay`, `Live Compile`, and `Experiment` entry paths.

**Acceptance criteria**

- Replay mode launches without an OpenAI API key.
- Live mode indicates that credentials and network access are required.
- The active mode remains visible throughout the session.
- Recorded model artifacts are visibly labeled as recorded.

#### PRD-MOD-002 — Canonical demo project — MUST

The application must include one preconfigured simulated deployment workflow and canonical hero claim.

**Acceptance criteria**

- The demo can be started without creating a project manually.
- The reference manifest, state projection, and four fault families are inspectable.
- No real external infrastructure is contacted in replay mode.

#### PRD-MOD-003 — Session reset — MUST

The user must be able to reset the canonical demo to a known state.

**Acceptance criteria**

- Reset clears local scenario state, consumed approvals, and prior result state.
- Reset does not delete source fixtures.
- Re-running after reset produces the documented deterministic result.

### 16.2 Claim intake and compilation

#### PRD-CLM-001 — Natural-language guarantee input — MUST

The product must accept a natural-language operational guarantee and workflow entry-point selection.

**Acceptance criteria**

- Empty claims are rejected.
- The hero claim is preloaded in replay mode.
- The UI explains that guarantees must be bounded and operational.

#### PRD-CLM-002 — Structured `ClaimSpec` — MUST

GPT-5.6 must produce a schema-validated `ClaimSpec` containing at least:

- claim identifier and version;
- original guarantee;
- operational subject and action boundary;
- authorization object;
- relevant state projection;
- compliant predicates;
- violation hypotheses;
- candidate code locations;
- assumptions;
- exclusions.

**Acceptance criteria**

- Invalid model output does not proceed silently.
- Schema errors are surfaced with a bounded retry path in live mode.
- Replay mode loads a fixture that passes the same validator.
- The verifier never reads free-form model prose as an executable verdict.

#### PRD-CLM-003 — Human review gate — MUST

The user must review and approve or edit the compiled claim before scenario generation.

**Acceptance criteria**

- Scenario execution is disabled until review is acknowledged.
- State projection fields can be inspected.
- Any edit creates a new ClaimSpec version or marks the fixture as modified.

#### PRD-CLM-004 — Semantic-to-code mapping — MUST

The compiled claim must identify concrete repository symbols or boundaries associated with approval, execution, state access, and telemetry.

**Acceptance criteria**

- At least one code location is associated with every selected semantic object.
- Missing mappings are shown as unresolved, not invented.
- The canonical fixture maps to actual files in the repository.

#### PRD-CLM-005 — Model role disclosure — MUST

The UI and evidence report must identify which outputs came from GPT-5.6 and which decisions were deterministic.

**Acceptance criteria**

- Model-derived artifacts are tagged.
- Pass/fail status is tagged as deterministic.
- The README can reproduce this division from repository evidence.

### 16.3 Scenario generation and ground truth

#### PRD-SCN-001 — Compliant execution generator — MUST

The runner must generate deterministic compliant executions for the hero guarantee.

**Acceptance criteria**

- Compliant ground truth is independent of claim telemetry.
- Repeated runs with the same seed produce equivalent scenario outcomes.
- At least one compliant control includes a benign non-projected state change.

#### PRD-SCN-002 — Four violation families — MUST

The runner must support FF-01 through FF-04.

**Acceptance criteria**

- Every family has a documented injector and ground-truth label.
- Every injector changes the intended semantic condition, not merely a display label.
- The UI identifies the injection point and expected violated predicate.

#### PRD-SCN-003 — Seed and scenario identity — MUST

Every execution must record a scenario ID, family, variant, seed, and ground-truth label outside the verifier's evidence surface.

**Acceptance criteria**

- Results can be reproduced from the scenario catalog.
- Ground-truth metadata is not available to the claim verifier.
- The evidence package lists synthesis and held-out membership.

#### PRD-SCN-004 — Synthesis/held-out separation — MUST

Scenario variants used to select the proof surface must be distinct from held-out variants.

**Acceptance criteria**

- Held-out fixtures are not read by the selector.
- The result report identifies the split.
- A test fails if held-out membership leaks into selection input.

#### PRD-SCN-005 — Scenario catalog inspection — SHOULD

The UI should allow the user to inspect scenario definitions before execution without exposing held-out implementation details to the selector.

**Acceptance criteria**

- Synthesis and compliant-control scenarios show ID, family, seed, mutation or benign variation, and expected ground truth.
- Held-out scenarios expose only the metadata necessary for audit before selection; their mutation payload is not passed to the selector.
- Scenario inspection does not alter the committed split or seed.

### 16.4 Baseline telemetry and insufficiency diagnosis

#### PRD-TEL-001 — Baseline telemetry surface — MUST

The unpatched workflow must emit generic lifecycle evidence sufficient for ordinary observability but insufficient for the hero guarantee.

Canonical baseline fields:

```text
approval.received
executor.called
executor.status
trace_id
timestamp
```

**Acceptance criteria**

- Baseline telemetry contains no approval-side or execution-side manifest digest.
- Baseline telemetry contains no state projection binding.
- Baseline telemetry contains no non-replayable approval consumption evidence.
- The application can display raw and normalized baseline events.

#### PRD-TEL-002 — Trace normalization — MUST

The analyzer must remove or normalize volatile fields that do not constitute claim-relevant evidence.

**Acceptance criteria**

- Random IDs and timing noise cannot create false separability.
- Normalization rules are inspectable.
- Ground-truth labels are excluded.
- Duplicate or out-of-order events are handled according to documented rules.

#### PRD-TEL-003 — Insufficiency diagnosis — MUST

The system must determine whether current evidence supports the bounded verifier across the synthesis scenarios.

**Acceptance criteria**

- The hero baseline produces `UNTESTABLE WITH CURRENT EVIDENCE`.
- The result identifies missing predicate dependencies rather than only showing a low score.
- A baseline that is already sufficient produces `ALREADY TESTABLE` and does not force a patch.
- Missing evidence produces `UNKNOWN` or `UNTESTABLE`, never an implicit pass.

#### PRD-TEL-004 — Aligned comparison view — MUST

The UI must align compliant and violating executions by semantic stages.

**Acceptance criteria**

- Approval, execution, and result stages appear side by side.
- Claim-relevant evidence is visually distinguished from generic telemetry.
- The difference is understandable without opening a generic tracing product.
- Color is not the sole indicator of compliance or violation.

### 16.5 Candidate evidence synthesis

#### PRD-SYN-001 — Candidate probe universe — MUST

GPT-5.6 must propose a bounded candidate universe of semantic probes tied to code boundaries.

**Acceptance criteria**

- The canonical universe contains approximately 8–12 probes unless the experiment document justifies otherwise.
- Probes declare source location, type, retention, estimated bytes, and predicate dependencies.
- Raw prompts, raw artifacts, secrets, and credentials are prohibited candidates.
- Current, derived, and newly instrumented observables are distinguishable.

#### PRD-SYN-002 — Candidate predicates — MUST

The system must represent deterministic predicates separately from probes.

**Acceptance criteria**

- Every predicate lists its required probes.
- Supported canonical predicate classes include equality, freshness, ordering, session binding, uniqueness/consumption, and state compatibility.
- A probe is not presented as sufficient merely because its value differs in one run.

#### PRD-SYN-003 — Candidate rationale — MUST

Every candidate must include a concise reason it may help distinguish a fault family.

**Acceptance criteria**

- Rationale identifies the fault families targeted.
- Rationale distinguishes evidence sufficiency from operational usefulness.
- Unsupported causal claims are not generated from trace parentage alone.

#### PRD-SYN-004 — Distractors and rejected alternatives — MUST

The canonical experiment must include candidates that are unnecessary, insufficient, or disallowed.

**Acceptance criteria**

- At least two candidates are not selected.
- At least one generic observability field is shown to be insufficient.
- At least one high-content alternative is rejected for privacy or scope reasons.
- The final result explains why rejected candidates were not chosen.

#### PRD-SYN-005 — User edits — SHOULD

The user should be able to include, exclude, or change the cost metadata of a candidate before deterministic selection, with the modification recorded.

**Acceptance criteria**

- Every edit creates a new candidate-universe version or an explicit modification record.
- Selection uses the edited universe and displays the active version.
- Edits do not mutate committed ground-truth labels or held-out scenario definitions.

### 16.6 Patch planning and materialization

#### PRD-PAT-001 — Patch specification — MUST

TEKMERION must generate a structured patch specification containing:

- files and symbols to modify;
- probes to emit;
- predicates or verifier changes;
- canonicalization requirements;
- tests to add;
- prohibited data capture;
- expected side effects and risks.

**Acceptance criteria**

- The patch specification is machine-readable and human-readable.
- Every selected probe maps to at least one concrete instrumentation location.
- Every selected predicate maps to verifier logic.

#### PRD-PAT-002 — Concrete diff — MUST

The canonical path must result in a concrete repository diff created with Codex assistance.

**Acceptance criteria**

- Changed files are shown.
- The diff can be inspected before application or before being accepted as canonical.
- The diff includes instrumentation, verifier logic, and tests.
- A prose-only patch recommendation fails acceptance.

#### PRD-PAT-003 — Human approval before application — MUST

Generated code changes must require explicit human approval.

**Acceptance criteria**

- No patch is applied merely because model output exists.
- The user can reject or defer the patch.
- The result records who or what approved the patch in the local demo context.

#### PRD-PAT-004 — Safe application and rollback — MUST

The patch workflow must preserve a recoverable pre-patch state.

**Acceptance criteria**

- Patch application failure does not leave the canonical demo unusable.
- Tests run after application.
- The user can reset to the baseline fixture or Git state.
- The patch is restricted to the repository workspace.

#### PRD-PAT-005 — Codex integration boundary — MUST

The MVP must demonstrate Codex as the patch materializer and build collaborator, but it does not require autonomous in-app orchestration of Codex.

**Acceptance criteria**

- The repository contains the patch specification consumed by Codex.
- The primary Codex thread contains the majority of core implementation work.
- The canonical diff and tests are attributable to that workflow.
- If programmatic invocation is omitted, the UI and README describe the human-approved handoff honestly.

#### PRD-PAT-006 — Programmatic Codex invocation — COULD

A future or stretch path may invoke Codex through a supported interface, but this cannot endanger deterministic replay, security, or the deadline.

### 16.7 Proof-surface selection

#### PRD-SEL-001 — Deterministic exact selection — MUST

Conventional deterministic software must select the proof surface from the declared predicate-implementation universe and derive its required probe closure.

**Acceptance criteria**

- Model output does not choose the winner by authority.
- Selection is reproducible from the same inputs and invariant to candidate input order.
- The canonical implementation includes an exhaustive oracle over predicate subsets within the bound declared by `FORMAL_MODEL.md`.
- An optimized selector, when present, produces the same optimal class and representative as the oracle.
- Unsatisfied candidate universes produce `NO SUFFICIENT SURFACE FOUND`.
- No unused probe appears in the canonical selected surface.

#### PRD-SEL-002 — Bounded minimality and optimal-class disclosure — MUST

The product must describe minimality relative to the declared obligations, candidate probes, predicate implementations, primary-cost ordering, and synthesis scenarios.

**Acceptance criteria**

- The UI never says “globally minimal.”
- The evidence report records the formal-model, universe, predicate-library, cost-model, and synthesis-catalog versions.
- Every surface with the same minimal primary cost is preserved as part of the optimal equivalence class.
- A documented tie-breaker selects only the deterministic representative; it does not erase or rank equal-primary-cost alternatives.
- The UI distinguishes representative-local necessity from necessity across the entire optimal class.

#### PRD-SEL-003 — Transparent primary cost and separate tie-break — MUST

Selection inputs must expose concrete dimensions rather than an opaque privacy score. The primary objective and deterministic tie-break must be separate data.

Minimum primary-cost dimensions:

- sensitive-category count;
- retention class;
- cross-session linkability class;
- reversible-content risk;
- exact serialized evidence bytes over the fixed synthesis catalog;
- capture location count;
- selected probe count;
- selected predicate count.

**Acceptance criteria**

- Raw content and secrets are hard constraints, not merely low weights.
- The exact lexicographic primary-cost order and aggregation rules are documented in `FORMAL_MODEL.md` and instantiated in `EXPERIMENT.md`.
- Stable element IDs are used only after the optimal primary-cost class is known.
- The UI can explain why the winning cost class outranked another class and why one representative was chosen within a tie.
- Measured latency overhead is reported as a validation metric; it is not silently folded into the primary cost unless the formal model is revised.

#### PRD-SEL-004 — Held-out isolation — MUST

Held-out performance must not influence surface selection.

**Acceptance criteria**

- Selector inputs contain synthesis scenarios only.
- A test verifies that held-out results are computed after selection.

### 16.8 Validation, ablation, and metrics

#### PRD-VAL-001 — Deterministic verification — MUST

The selected surface must be evaluated by deterministic predicates over captured evidence.

**Acceptance criteria**

- Every run returns exactly one of `PASS`, `FAIL`, `UNKNOWN`, or `ERROR`, plus predicate-level reasons.
- Aggregate precedence is `ERROR` first, then `FAIL`, then `UNKNOWN`, then `PASS`, as defined in `FORMAL_MODEL.md`. The canonical total order is: ERROR > FAIL > UNKNOWN > PASS.
- `PASS` requires every selected predicate to return true.
- Missing or ambiguous required evidence returns `UNKNOWN` unless a definite `FAIL` or higher-precedence `ERROR` exists.
- Schema, canonicalization, integrity, or runtime processing failure returns `ERROR`; it is never presented as a claim violation.
- The model is not called to decide the result.

#### PRD-VAL-002 — Synthesis-set acceptance — MUST

The selected surface must correctly evaluate all synthesis scenarios before held-out validation begins.

**Acceptance criteria**

- All synthesis violations are detected.
- All synthesis compliant controls pass.
- Failure blocks `TESTABLE` status.

#### PRD-VAL-003 — Held-out evaluation — MUST

The product must evaluate at least eight held-out violating variants and held-out compliant controls according to `EXPERIMENT.md`.

**Acceptance criteria**

- At least 7/8 held-out violations are detected for minimum continuation.
- No held-out compliant control is rejected.
- A miss is shown explicitly with family and predicate analysis.
- Strong success is 8/8 held-out violations with zero false rejection.

#### PRD-VAL-004 — Ablation — MUST

The product must remove selected elements and rerun relevant scenarios.

**Acceptance criteria**

- At least one necessity result is shown for each supported fault family, either at probe or predicate level.
- An element that is never necessary is challenged for removal.
- Ablation results are included in the final package.

#### PRD-VAL-005 — Overhead measurement — MUST

The experiment must measure latency and telemetry-volume overhead.

**Acceptance criteria**

- Baseline and patched runs use the same local environment and comparable scenarios.
- Median local latency overhead is reported.
- Added bytes per run are reported.
- The target is median latency overhead at or below 5% for the canonical run, subject to NFR clarification.

#### PRD-VAL-006 — Privacy properties — MUST

The result must report concrete data-minimization properties.

**Acceptance criteria**

- Raw prompts retained: `0`.
- Raw artifacts retained in telemetry: `0`.
- Sensitive categories, retention, linkability, and reversibility risks are listed.
- Digests are not described as anonymous.

#### PRD-VAL-007 — Behavioral regression — MUST

Instrumentation must not change the intended action semantics of compliant runs.

**Acceptance criteria**

- Pre-patch and post-patch compliant outcomes are equivalent under the simulator's behavioral contract.
- Patch tests cover canonicalization and action execution.
- Any behavior change blocks release.

### 16.9 Results and evidence package

#### PRD-RES-001 — Status taxonomy — MUST

The product must use the following statuses where applicable:

```text
DRAFT
COMPILED — REVIEW REQUIRED
UNTESTABLE WITH CURRENT EVIDENCE
ALREADY TESTABLE
PATCH READY FOR REVIEW
VALIDATING
TESTABLE UNDER STATED ASSUMPTIONS
NO SUFFICIENT SURFACE FOUND
VALIDATION FAILED
INCONCLUSIVE
```

**Acceptance criteria**

- `TESTABLE UNDER STATED ASSUMPTIONS` is emitted only after all required gates pass.
- Partial or failed held-out validation cannot be hidden behind a success status.
- Status includes a short machine-readable code.

#### PRD-RES-002 — Trust assumptions — MUST

Every final result must list assumptions not independently established.

Canonical assumptions include:

- instrumented code is the code executed;
- telemetry exporter is honest and complete;
- canonicalization is correct;
- scoped digest key is not compromised;
- simulator ordering and clock rules hold;
- scenario catalog does not exhaust all future failures.

**Acceptance criteria**

- Assumptions are visible on the final result screen and in the exported package.
- At least the canonical six assumptions are present unless explicitly replaced with stricter ones.
- Assumptions are not hidden in tooltips or source code only.
- The result distinguishes assumptions from validated findings and known limitations.

#### PRD-RES-003 — Proof surface package — MUST

The product must export or expose a package containing:

- ClaimSpec and version;
- repository commit identifier;
- scenario catalog and split;
- candidate universe;
- selected probes and predicates;
- code locations;
- patch diff or patch identifier;
- validation and ablation results;
- cost and privacy properties;
- trust assumptions;
- verifier command;
- known limitations.

**Acceptance criteria**

- The package is generated from the same run shown in the result screen.
- Machine-readable and human-readable representations agree on claim ID, surface ID, and status.
- Missing required artifacts block package completion.
- The package can be inspected in replay mode without network access.

#### PRD-RES-004 — Claim-safe copy — MUST

The product must avoid copy that states or implies universal proof, human-intent verification, global minimality, or tamper-proof evidence.

**Acceptance criteria**

- Automated copy checks cover the canonical prohibited phrases and close variants.
- Final success copy includes the bounded claim, validation scope, and trust assumptions.
- “Minimum” is qualified by the declared candidate universe and scenarios.
- Trace lineage is not described as proof of real-world causality.

### 16.10 CI and developer integration

#### PRD-CI-001 — Machine-checkable command — MUST

The repository must provide a deterministic verification command.

Target form:

```bash
npm run verify:claim
```

**Acceptance criteria**

- Exit code `0` indicates the bounded fixture passes.
- Non-zero exit indicates violation, unknown evidence, or validation error according to documented codes.
- Output includes claim ID and predicate results.

#### PRD-CI-002 — Regression test — MUST

The patch must add at least one regression test that fails before instrumentation/verifier completion and passes afterward.

**Acceptance criteria**

- The test's pre-patch failure is documented or reproducible from the baseline fixture.
- The post-patch test passes for compliant execution and fails for its target violation.
- The test invokes deterministic verifier logic rather than model judgment.

#### PRD-CI-003 — GitHub Actions workflow — SHOULD

A CI workflow should run install, lint, typecheck, unit tests, integration tests, and claim verification.

**Acceptance criteria**

- The workflow invokes the same documented validation commands used locally.
- Claim verification requires no OpenAI API key.
- A supported violating fixture causes a non-zero job result with a predicate-level reason.
- Workflow permissions are read-only except where checkout or artifact upload explicitly requires otherwise.

#### PRD-CI-004 — GitHub Action product packaging — COULD

Packaging TEKMERION itself as a reusable GitHub Action is outside MUST scope.

### 16.11 Judge and demo experience

#### PRD-JDG-001 — One-command judge mode — MUST

From a clean checkout on the supported platform, judges must have a documented path equivalent to:

```bash
npm ci
npm run judge
```

**Acceptance criteria**

- The command starts the replay UI or prints the local URL.
- Canonical fixtures are loaded automatically.
- No API key is required.
- No real external side effect occurs.

#### PRD-JDG-002 — Deterministic verification command — MUST

A second documented command must run the canonical experiment or verification without the UI.

Target form:

```bash
npm run verify
```

**Acceptance criteria**

- The command completes without launching the browser.
- It uses included canonical fixtures.
- It returns a documented exit code and a concise result summary.
- Repeated runs from reset state produce the same status and selected surface.

#### PRD-JDG-003 — Supported-platform statement — MUST

The README must name supported platforms and versions rather than implying universal compatibility.

Minimum intended platform:

```text
Ubuntu 24.04 under WSL2
Node.js LTS
Modern Chromium-based browser
```

**Acceptance criteria**

- The README names tested Node.js and browser versions before submission.
- Unsupported environments are not presented as supported.
- WSL path and startup instructions are explicit enough for a clean checkout.

#### PRD-JDG-004 — Replay provenance — MUST

Recorded model outputs and results must include provenance metadata and must not be presented as live calls.

**Acceptance criteria**

- Every recorded model artifact includes model family, creation timestamp, schema version, and content digest or fixture ID.
- Replay UI displays a `Recorded fixture` label.
- Live mode displays a distinct `Live GPT-5.6` label.

#### PRD-JDG-005 — Under-three-minute comprehension — MUST

The canonical UI path and demo script must communicate claim, blindness, synthesis, patch, validation, and result in under three minutes.

**Acceptance criteria**

- A timed dry run completes in 170 seconds or less, preserving margin below the official limit.
- The path does not require terminal troubleshooting or manual fixture editing.
- All six narrative beats are visible or verbally explained.

### 16.12 Build and submission evidence

#### PRD-HAC-001 — Codex collaboration evidence — MUST

The README must explain:

- where Codex accelerated implementation;
- what core functionality it built;
- what product, engineering, and design decisions remained human decisions;
- how the patch-materialization workflow used Codex.

**Acceptance criteria**

- The README names at least three concrete Codex contributions tied to files or subsystems.
- It names at least three consequential human decisions.
- Claims are consistent with Git history and the primary session record.

#### PRD-HAC-002 — GPT-5.6 evidence — MUST

The code, README, and demo must show GPT-5.6 as a meaningful product component, not only a model used to write code.

**Acceptance criteria**

- A live product code path invokes GPT-5.6 for ClaimSpec or candidate-evidence synthesis.
- The repository contains the validated output schema and model-call boundary.
- The demo explains the semantic task performed by GPT-5.6.
- Removing the model path would remove a documented product capability, not only copy generation.

#### PRD-HAC-003 — Primary Codex Session ID — MUST

The `/feedback` Session ID from the primary thread where most core functionality was built must be preserved in the submission checklist.

**Acceptance criteria**

- The ID is recorded in `hackathon/SUBMISSION_CHECKLIST.md` or its approved equivalent.
- The ID is captured before the primary thread is abandoned or deleted.
- The referenced thread corresponds to the majority of core implementation work.

#### PRD-HAC-004 — Repository access — MUST

The submitted repository must be public with appropriate licensing or privately shared with `testing@devpost.com` and `build-week-event@openai.com`, as specified by the current rules.

**Acceptance criteria**

- Repository access is tested from a non-owner context before submission.
- A license file and third-party notices are present where required.
- If private, both `testing@devpost.com` and `build-week-event@openai.com` have access.

#### PRD-HAC-005 — Pre-existing concept disclosure — MUST

The README or build evidence must distinguish pre-hackathon conceptual research from implementation created during the submission period using dated commits and session evidence.

**Acceptance criteria**

- Concept research is labeled as pre-implementation work.
- The first implementation commit and subsequent material changes are dated within the eligible period.
- New functionality is traceable to commits and Codex session evidence.

#### PRD-HAC-006 — Demo video — MUST

The submission must include a public YouTube video under three minutes, with audio explaining the working product and how Codex and GPT-5.6 were used.

**Acceptance criteria**

- The final uploaded video is publicly accessible without login.
- Duration is below three minutes.
- Audio covers the working product, Codex collaboration, and GPT-5.6 product role.
- The URL is entered in the Devpost submission and tested.

#### PRD-HAC-007 — Third-party rights — MUST

Dependencies, fonts, icons, screenshots, music, trademarks, and other assets must be licensed or omitted. The video should avoid unnecessary third-party branding and copyrighted music.

**Acceptance criteria**

- Dependency licenses and third-party notices are reviewed before release.
- The video contains no unlicensed music, unauthorized trademarks, or unexplained third-party assets.
- Any required attribution appears in the repository or submission.
- Every third-party SDK, API, dataset, and asset is used under applicable authorization and license terms.

#### PRD-HAC-008 — Judge availability through the judging period — MUST

The working project, repository access, hosted replay if used, and any test credentials must remain available free of charge and without avoidable restriction through the end of the official judging period.

**Acceptance criteria**

- Public or private repository access is rechecked after submission.
- Any hosted replay or test account remains active through 2026-08-05 17:00 PDT unless the official schedule changes.
- `hackathon/SUBMISSION_CHECKLIST.md` includes an availability owner and post-submission verification step.
- No judge path depends on expiring local credentials owned only by the entrant.

#### PRD-HAC-009 — Submission language — MUST

Submission text, testing instructions, and the demonstration video must be in English or include a complete English translation.

**Acceptance criteria**

- Devpost description and judge instructions are available in English.
- The video narration is in English or has a complete English translation supplied with the submission.
- Technical labels shown in the canonical judge path are understandable without Spanish-only context.

### 16.13 Product-level privacy and safety

#### PRD-SEC-001 — No raw prompts or artifacts in telemetry — MUST

The canonical proof surface must retain neither raw prompts nor raw action artifacts.

**Acceptance criteria**

- Automated fixture and telemetry inspection finds no raw prompt or raw manifest payload.
- UI exports and evidence packages contain only approved metadata.
- A deliberately injected raw-content candidate is rejected before patch application.

#### PRD-SEC-002 — Repository and log content treated as untrusted — MUST

Model-facing repository text, comments, logs, and fixtures must be considered potentially adversarial instructions.

**Acceptance criteria**

- Model prompts delimit repository/log content as data and restate trusted instructions outside that content.
- Repository content cannot directly authorize patch application or change the final verifier policy.
- At least one prompt-injection fixture is covered by a test or documented manual check.

#### PRD-SEC-003 — Secret scanning — MUST

Generated telemetry, fixtures, and commits must be scanned for common secret patterns before release.

**Acceptance criteria**

- A documented secret-scan command is included in validation.
- Known fake test tokens are allowlisted explicitly or avoided.
- Any unresolved finding blocks release.

#### PRD-SEC-004 — Workspace-only patching — MUST

Patch materialization must be restricted to the repository workspace and must not access production credentials or systems.

**Acceptance criteria**

- Codex runs with workspace-scoped permissions and approval for escalation.
- The canonical patch touches only approved repository paths.
- Replay and tests use simulator credentials or no credentials.

#### PRD-SEC-005 — Scoped digest strategy — SHOULD

The canonical implementation should use canonicalized, session- or tenant-scoped keyed digests rather than stable unkeyed hashes where feasible.

**Acceptance criteria**

- Canonicalization is tested independently from digest comparison.
- The demo key or secret is generated locally or supplied through the environment and is never committed.
- Digest scope prevents stable cross-session correlation in the canonical path where feasible.
- Product copy states remaining dictionary, collision, key-compromise, and linkability assumptions.

#### PRD-SEC-006 — No external product analytics — MUST

The MVP must not send user, repository, or experiment analytics to an external analytics service.

**Acceptance criteria**

- No external analytics SDK is included.
- Replay mode makes no analytics request.
- Any application logging remains local and documented.

---

## 17. User stories and scenario acceptance

### US-01 — Discover that approval telemetry is insufficient

**As an** agentic platform engineer,  
**I want** to compare a compliant and violating execution,  
**so that** I can see whether current records support the approval claim.

**Acceptance**

- Given the unpatched workflow, when the canonical compliant and manifest-drift scenarios run, then the baseline claim-relevant view is indistinguishable and the status is `UNTESTABLE WITH CURRENT EVIDENCE`.

### US-02 — Review the compiled claim

**As a** security reviewer,  
**I want** to inspect the state projection and predicates generated from the guarantee,  
**so that** the model does not silently redefine the property.

**Acceptance**

- Given a valid model output, when I open ClaimSpec review, then I can see the action boundary, authorization object, projection, predicates, assumptions, exclusions, and code mappings before proceeding.

### US-03 — Reject an overbroad state projection

**As a** workflow owner,  
**I want** to remove irrelevant state fields,  
**so that** benign changes do not invalidate approval.

**Acceptance**

- Given a projection containing an unrelated field, when it is removed and the claim version is updated, then a benign change to that field remains compliant.

### US-04 — See candidate evidence tradeoffs

**As a** reliability engineer,  
**I want** to compare sufficient, insufficient, and disallowed evidence candidates,  
**so that** the selected surface is understandable.

**Acceptance**

- The candidate view includes at least one insufficient generic field, one rejected raw-content alternative, and at least two unselected candidates.

### US-05 — Review the patch before application

**As a** repository owner,  
**I want** to inspect the exact diff and tests,  
**so that** generated instrumentation cannot silently change system behavior.

**Acceptance**

- The patch is not applied until approved, changed files are listed, and rejection leaves the baseline workflow intact.

### US-06 — Detect manifest drift

**As a** platform engineer,  
**I want** the verifier to reject execution of a different manifest,  
**so that** post-approval regeneration or mutation is visible.

**Acceptance**

- Approved `1.4.2` and executed `1.4.3` returns `FAIL` with the manifest-binding predicate identified.

### US-07 — Detect stale relevant state but tolerate benign state changes

**As a** platform engineer,  
**I want** state preconditions to bind only claim-relevant fields,  
**so that** unsafe drift fails without making every concurrent change an error.

**Acceptance**

- A change to `deployment.currentVersion` or `policy.revision` fails.
- A change outside the projection passes.

### US-08 — Detect approval replay

**As a** security engineer,  
**I want** expired, cross-session, or reused approvals to fail,  
**so that** an old authorization cannot be treated as current.

**Acceptance**

- A second execution with a consumed envelope fails with a replay or uniqueness reason.

### US-09 — Detect executor-boundary mutation

**As a** security engineer,  
**I want** actual tool arguments to be bound to approval,  
**so that** logging planner output alone is not mistaken for execution evidence.

**Acceptance**

- Approved replicas `3` and executed replicas `30` fails even when planner and UI records remain unchanged.

### US-10 — Understand local minimality

**As a** skeptical reviewer,  
**I want** to see the declared candidate universe and ablations,  
**so that** “minimum” is an inspectable local claim.

**Acceptance**

- The final screen names the obligations, candidate universe, primary-cost model, complete equal-primary-cost class, deterministic representative, and class-aware ablation results.

### US-11 — Run without an API key

**As a** hackathon judge,  
**I want** a deterministic replay mode,  
**so that** I can test the product without credentials or model variability.

**Acceptance**

- `npm run judge` starts the canonical replay from a clean supported checkout with no API key.

### US-12 — Verify in CI

**As a** repository owner,  
**I want** a machine-checkable command,  
**so that** approval evidence regressions can fail a build.

**Acceptance**

- `npm run verify:claim` returns documented exit codes and predicate-level output.

### US-13 — Inspect privacy properties

**As a** governance reviewer,  
**I want** concrete field, retention, and linkability information,  
**so that** “privacy-conscious” is not an unsupported slogan.

**Acceptance**

- The result reports zero raw prompts and artifacts, added bytes, retention class, sensitive categories, and linkability/reversibility notes.

### US-14 — Observe an honest failure

**As a** user,  
**I want** the product to stop when no candidate surface works,  
**so that** the demo does not manufacture certainty.

**Acceptance**

- Removing a required candidate dependency can produce `NO SUFFICIENT SURFACE FOUND` or `VALIDATION FAILED` with actionable reasons.

### US-15 — Understand the role of GPT-5.6 and Codex

**As a** judge,  
**I want** the product and repository to show what the model inferred and what Codex changed,  
**so that** both required tools are meaningfully central.

**Acceptance**

- The demo identifies the GPT-5.6 ClaimSpec/probe synthesis, the Codex-created diff/tests, and the deterministic selector/verifier.

---

## 18. Screen and interaction specification

The canonical experience should use a single guided workflow with a visible progress rail. A complex dashboard is not required.

### Screen 1 — Start / Mode

**Purpose:** choose `Replay`, `Live Compile`, or `Experiment`.

**Required elements:**

- TEKMERION name and descriptor;
- one-sentence product explanation;
- canonical demo card;
- mode labels and requirements;
- supported-platform note;
- reset action.

**Primary action:** `Open canonical claim`.

### Screen 2 — Claim Intake

**Purpose:** establish the bounded guarantee.

**Required elements:**

- guarantee text area;
- workflow selector;
- scope guidance;
- warning against claims of human intention or universal correctness;
- compile button.

**Primary action:** `Compile claim`.

### Screen 3 — ClaimSpec Review

**Purpose:** make semantic interpretation inspectable.

**Required elements:**

- original guarantee;
- operational form;
- authorization object;
- action boundary;
- state projection;
- predicates;
- fault families;
- assumptions and exclusions;
- code symbol mapping;
- model provenance label.

**Primary action:** `Approve ClaimSpec`.

### Screen 4 — Scenario Lab

**Purpose:** show compliant and violating worlds with ground truth separated from verifier evidence.

**Required elements:**

- scenario catalog;
- synthesis/held-out labels;
- seeds;
- fault family;
- injection point;
- run controls;
- ground-truth explanation.

**Primary action:** `Run baseline scenarios`.

### Screen 5 — Baseline Blind Spot

**Purpose:** make evidentiary insufficiency visually obvious.

**Required elements:**

- aligned compliant/violating traces;
- raw vs normalized view;
- current probes and predicates;
- unmet predicate dependencies;
- status `UNTESTABLE WITH CURRENT EVIDENCE`.

**Primary action:** `Synthesize missing evidence`.

### Screen 6 — Candidate Proof Surfaces

**Purpose:** compare candidates and tradeoffs.

**Required elements:**

- probe table;
- predicate dependency graph or readable equivalent;
- target fault families;
- source code location;
- current/derived/new classification;
- bytes, retention, linkability, and raw-content properties;
- rejected alternatives;
- model provenance label.

**Primary action:** `Create patch specification`.

### Screen 7 — Patch Review

**Purpose:** preserve human control over code changes.

**Required elements:**

- changed files;
- diff;
- instrumentation points;
- verifier changes;
- tests;
- prohibited data capture checks;
- Codex provenance;
- approve/reject/reset actions.

**Primary action:** `Apply and validate`.

### Screen 8 — Selection and Validation

**Purpose:** show deterministic search and evidence.

**Required elements:**

- candidate universe size;
- number of evaluated predicate subsets;
- winning surface;
- complete equal-primary-cost alternatives, if any;
- synthesis results;
- held-out results;
- compliant controls;
- overhead and bytes;
- ablations;
- failure details.

**Primary action:** `Open proof surface package`.

### Screen 9 — Final Result

**Purpose:** deliver the bounded certificate.

**Required elements:**

- status;
- claim;
- selected probes and predicates;
- local minimality statement;
- validation summary;
- trust assumptions;
- residual blind spots;
- patch identifier;
- verifier command;
- export action.

### Screen 10 — Judge Guide

**Purpose:** let a judge reproduce the canonical experience quickly.

**Required elements:**

- one-command setup;
- deterministic run command;
- expected output;
- architecture summary;
- GPT-5.6/Codex role summary;
- limitations;
- link or pointer to README and build evidence.

---

## 19. Product state machine

```text
NEW
  ↓
CLAIM_DRAFT
  ↓
CLAIM_COMPILED_REVIEW_REQUIRED
  ├── invalid → CLAIM_COMPILATION_ERROR
  ↓ approved
SCENARIOS_READY
  ↓
BASELINE_RUNNING
  ├── current evidence sufficient → ALREADY_TESTABLE
  └── insufficient → UNTESTABLE_CURRENT_EVIDENCE
                         ↓
                  CANDIDATES_READY
                         ↓
                  PATCH_READY_REVIEW
                  ├── rejected → UNTESTABLE_CURRENT_EVIDENCE
                  ├── failed → PATCH_FAILED
                  └── approved/applied
                         ↓
                      VALIDATING
                  ├── no subset → NO_SUFFICIENT_SURFACE
                  ├── failed gates → VALIDATION_FAILED
                  ├── incomplete → INCONCLUSIVE
                  └── pass → TESTABLE_UNDER_ASSUMPTIONS
```

Every terminal or error state must preserve enough information to explain the reason and allow reset or export.

---

## 20. Product data artifacts

Exact schemas belong in `ARCHITECTURE.md`; the product contract requires the following artifacts.

### 20.1 `ClaimSpec`

Required product fields:

```text
claimId
version
originalText
operationalStatement
workflowEntryPoint
authorizationObject
actionBoundary
stateProjection[]
predicateCandidates[]
violationHypotheses[]
codeMappings[]
assumptions[]
exclusions[]
modelProvenance
reviewStatus
```

### 20.2 `ScenarioDefinition`

```text
scenarioId
family
variant
seed
split: synthesis | held-out | compliant-control
groundTruth
injector
expectedViolatedPredicate
```

Ground truth must be isolated from verifier inputs.

### 20.3 `ProbeSpec`

```text
probeId
name
sourceClass: current | derived | new
codeLocation
dataType
captureBoundary
retentionClass
estimatedBytes
sensitiveCategories[]
linkabilityClass
rawContentRisk
predicateDependencies[]
modelRationale
```

### 20.4 `PredicateSpec`

```text
predicateId
class
description
requiredProbeIds[]
evaluationSemantics
targetFaultFamilies[]
```

### 20.5 `PatchSpec`

```text
patchId
claimSpecVersion
files[]
operations[]
probesAdded[]
predicatesAdded[]
testsAdded[]
prohibitedCaptures[]
risks[]
codexProvenance
reviewStatus
```

### 20.6 `ProofSurface`

```text
surfaceId
formalModelVersion
candidateUniverseVersion
predicateLibraryVersion
costModelVersion
selectedProbeIds[]
selectedPredicateIds[]
selectionMethod
primaryCost
optimalClassSurfaceIds[]
tieBreakKey
minimalityScope
synthesisDigest
```

`primaryCost` serializes the normative `PrimaryCost` value and defines the optimal class. `tieBreakKey` serializes the normative `TieBreakKey` and selects one deterministic representative only after all equal-primary-cost alternatives have been retained. `PrimaryCost` and `TieBreakKey` are separate normative objects. Stable element IDs are used only after the complete optimal class is known; they never belong in primary cost.

### 20.7 `ValidationReport`

```text
claimId
surfaceId
repositoryCommit
synthesisResults
heldOutResults
compliantControlResults
ablationResults
overheadResults
privacyProperties
status
trustAssumptions[]
knownLimitations[]
```

### 20.8 `EvidencePackage`

A versioned bundle or directory containing all of the above plus the verifier command, diff identifier, and human-readable summary.

---

## 21. Product metrics and success criteria

### 21.1 Core product metrics

| Metric | Meaning | MVP gate |
|---|---|---:|
| Supported fault families | Breadth of the bounded hero claim | 4 |
| Hero obligations | Semantics that must be covered | 7/7 |
| Synthesis violations | Cases used for selection | 12 |
| Synthesis compliant controls | False-positive controls used during selection | 12 |
| Held-out violations | Designed variants reserved for evaluation | 12 |
| Held-out compliant controls | Designed false-positive controls reserved for evaluation | 12 |
| Synthesis correctness | Surface fits declared synthesis catalog | 100% |
| Held-out catalog detection | Bounded validation result | 12/12 |
| Held-out false rejection | Compliant controls rejected | 0/12 |
| Unknown/error after patch | Incomplete or invalid evaluations | 0 |
| Optimal primary-cost class | Exact bounded selector result | Complete and preserved |
| Oracle/optimized agreement | Algorithmic exactness | Exact match, if optimized path exists |
| Selected probes/predicates | Surface legibility and size | Reported; no fixed cardinality gate |
| Raw prompts retained | Content exposure | 0 |
| Raw artifacts retained | Content exposure | 0 |
| Median local latency overhead | Instrumentation cost | ≤ 5% target |
| Added bytes per run | Telemetry cost | Reported, no hidden target |
| Fault-family ablation coverage | Interpretive necessity evidence | 4/4 families |

Formal selector/verifier semantics are defined in `FORMAL_MODEL.md`; exact sample allocation, descriptive uncertainty treatment, and measurement procedure are defined in `EXPERIMENT.md`.

### 21.2 Product comprehension metric

A reviewer who has not read the research should be able to answer, after the canonical demo:

1. What claim is being tested?
2. Why is the original telemetry insufficient?
3. What did GPT-5.6 infer?
4. What did Codex change?
5. What did deterministic software verify?
6. What does “minimal” mean here?
7. What remains unproven?

All seven must be answerable from the product and video without reading source code.

### 21.3 Anti-metrics

The following are not success metrics:

- number of spans;
- number of dashboards;
- amount of generated code;
- token usage;
- quantity of model calls;
- a synthetic privacy score;
- visual complexity;
- claims of universal correctness.

---

## 22. Error states and edge cases

### 22.1 Invalid model output

**Expected behavior:** reject schema-invalid output, show validation errors, retry a bounded number of times in live mode, and offer replay fixture recovery.

### 22.2 Model proposes raw content

**Expected behavior:** mark the candidate disallowed before selection and explain the policy violation.

### 22.3 Baseline already sufficient

**Expected behavior:** return `ALREADY TESTABLE`, show the existing proof surface, and avoid manufacturing an unnecessary patch.

### 22.4 No candidate subset is sufficient

**Expected behavior:** return `NO SUFFICIENT SURFACE FOUND`, identify uncovered scenarios or predicate dependencies, and allow candidate-universe revision.

### 22.5 Multiple equally optimal surfaces

**Expected behavior:** preserve and list the complete equal-primary-cost class for the declared bounded universe, then apply the documented tie-breaker only to choose the displayed/runtime representative. Do not imply uniqueness or encode element IDs inside primary cost.

### 22.6 Missing required event

**Expected behavior:** return `UNKNOWN` or validation error. Absence of evidence must not be treated as evidence of compliance.

### 22.7 Duplicate or reordered events

**Expected behavior:** normalize using scenario-local sequence and identity rules defined in architecture; surface unresolved ambiguity.

### 22.8 Clock skew or temporal ambiguity

**Expected behavior:** the local simulator uses declared clock semantics. The result discloses that distributed clock integrity is not proven by the MVP.

### 22.9 Canonicalization mismatch

**Expected behavior:** fail canonicalization tests and block validation. A digest mismatch caused by unstable serialization must not be sold as violation detection.

### 22.10 Patch compilation or test failure

**Expected behavior:** rollback or reset, preserve logs, and return `PATCH_FAILED`.

### 22.11 Patch changes action behavior

**Expected behavior:** behavioral regression gate fails and blocks success.

### 22.12 Held-out miss

**Expected behavior:** show the exact missed variant. If the minimum threshold is not reached, return `VALIDATION FAILED`; do not reclassify the held-out case into synthesis after observing the result without versioning the experiment.

### 22.13 Benign state change falsely rejected

**Expected behavior:** treat as a false positive, fail the relevant acceptance gate, and revise the projection or predicates.

### 22.14 Replay store reset

**Expected behavior:** reset must restore one-time approval consumption and scenario state deterministically.

### 22.15 API credentials absent

**Expected behavior:** live mode is disabled with setup guidance; replay remains fully available.

### 22.16 Network or model unavailable

**Expected behavior:** no fabricated output; offer retry or replay.

### 22.17 Candidate universe larger than exact-search limit

**Expected behavior:** stop or use a documented alternative only if `EXPERIMENT.md` and `ARCHITECTURE.md` approve it. Do not silently switch methods.

---

## 23. Privacy, safety, and trust requirements

This section defines product behavior; the detailed threat model is separate.

### 23.1 Data minimization

The canonical proof surface must use structured metadata rather than raw prompts or artifacts. Candidate alternatives that capture raw content may be displayed only as rejected examples and must not be retained in telemetry.

The local simulator necessarily contains synthetic ActionManifest inputs so that the workflow can execute and show what was approved. The no-raw-content claim applies to **telemetry, the selected proof surface, and exported evidence**, not to the synthetic input fixture itself. The UI and README must make this distinction explicit.

### 23.2 Digest language

The product must not call a digest anonymous. It should disclose:

- canonicalization method;
- key scope where keyed digests are used;
- retention duration;
- cross-session linkability;
- low-entropy recovery risk;
- collision and key-compromise assumptions.

### 23.3 Code-generation safety

- repository content is untrusted model input;
- model output is validated;
- patch application requires review;
- patch scope is allowlisted;
- no production credentials are available;
- no network access is required for replay;
- the simulator is side-effect free outside local fixture state.

### 23.4 Evidence integrity boundary

The product must state that it tests knowability from emitted evidence. It does not independently prove that the exporter, runtime, host, or evidence store is honest.

### 23.5 Surveillance boundary

The product must not add user-behavior monitoring unrelated to the bounded claim. Any future expansion must justify each field against a claim predicate.

---

## 24. Accessibility and usability

### 24.1 Language

The hackathon product UI, README, code identifiers, and demo copy will be in English. A Spanish explanation may be included in documentation but is not required for the judge path.

### 24.2 Visual accessibility

- do not rely only on red/green;
- provide text status and icons;
- maintain readable contrast;
- keep code and event data horizontally scrollable rather than visually clipped;
- provide labels for interactive elements;
- preserve keyboard access for the canonical flow.

### 24.3 Cognitive accessibility

- define `proof surface`, `probe`, `predicate`, and `scenario-minimal` in context;
- avoid presenting the full mathematical model before the user understands the claim;
- show one canonical pair before aggregate metrics;
- progressively disclose technical detail;
- keep the main narrative to claim → blindness → evidence → patch → validation.

### 24.4 Demo resilience

The canonical experience must work at a normal browser zoom and common laptop resolution without requiring multiple hidden panels or external dashboards.

---

## 25. Scope and backlog

### 25.1 MUST

- simulated deployment workflow;
- canonical hero guarantee;
- `ActionManifest` and `ApprovalEnvelope` semantics;
- four fault families;
- compliant and benign controls;
- natural-language claim input;
- GPT-5.6 structured ClaimSpec path;
- human ClaimSpec review;
- baseline telemetry and normalization;
- insufficiency diagnosis;
- candidate probes and predicates;
- candidate rationale, distractors, and rejected raw-content alternative;
- structured PatchSpec;
- concrete Codex-assisted diff and tests;
- human patch approval;
- deterministic subset selection;
- local minimality statement;
- synthesis/held-out separation;
- held-out validation;
- ablation;
- latency and byte measurement;
- zero raw prompt/artifact retention;
- aligned before/after UI;
- result with assumptions and blind spots;
- deterministic verifier command;
- replay judge mode without API key;
- README and submission evidence;
- primary `/feedback` Session ID.

### 25.2 SHOULD

- keyed, scoped digests;
- candidate editing;
- GitHub Actions workflow;
- downloadable evidence package;
- hosted replay demo;
- patch diff integrated into the UI;
- one alternate repository layout or renamed-symbol fixture;
- clear per-fault-family necessity visualization.

### 25.3 COULD

- programmatic Codex invocation;
- CLI claim intake;
- reusable GitHub Action packaging;
- OpenTelemetry Collector export;
- signed evidence bundle;
- second guarantee template;
- interactive predicate dependency graph.

### 25.4 WON'T

- arbitrary repository support;
- production cloud deployment;
- real destructive actions;
- full formal model checking;
- universal intent verification;
- global minimality;
- tamper-proof evidence;
- broad side-effect policy enforcement;
- generic LLM observability platform;
- multi-tenant SaaS;
- enterprise authentication or billing;
- Collector/Jaeger as required infrastructure;
- external product analytics.

---

## 26. Release gates and definition of done

### Gate R0 — Product contract ready

- `PRODUCT_BRIEF.md` approved;
- this PRD approved;
- hero guarantee and fallback unchanged;
- open human decisions assigned to later documents.

### Gate R1 — Reference workflow works

- planner, approval UI, executor, and simulator run locally;
- canonical compliant execution succeeds;
- reset works;
- no external destructive dependency exists.

### Gate R2 — Baseline blindness demonstrated

- all four fault families have a working injector;
- at least one canonical compliant/violating pair per family remains claim-indistinguishable under baseline telemetry;
- UI can show the blind spot.

**Kill action:** if this fails because the baseline accidentally contains the answer, revise baseline telemetry. If the fault family cannot be made semantically distinct, remove or replace the family before further work.

### Gate R3 — Semantic compilation works

- GPT-5.6 returns schema-valid ClaimSpec and candidates;
- code mappings point to real symbols;
- replay fixture passes the same schema;
- human review gate works.

**Fallback:** use the canonical recorded ClaimSpec in replay while preserving the live integration path. If the model cannot produce useful semantic mapping beyond hard-coded labels, the product thesis requires revision.

### Gate R4 — Patch is concrete and safe

- Codex-assisted patch exists;
- diff is reviewable;
- tests and verifier are added;
- behavioral regression passes;
- no raw content or secret capture is introduced.

### Gate R5 — Selection and validation pass

- all synthesis scenarios pass;
- minimum held-out threshold passes;
- no compliant held-out false rejection;
- ablation and cost report exist;
- result copy remains bounded.

**Fallback:** narrow to manifest equality while preserving the complete product loop.

### Gate R6 — Judge experience works from clean checkout

- `npm ci` succeeds;
- `npm run judge` succeeds without API key;
- deterministic verification command succeeds;
- supported platform is documented;
- expected output matches README.

### Gate R7 — Submission complete

- repository access configured;
- license and third-party attribution reviewed;
- README collaboration section complete;
- `/feedback` Session ID recorded;
- video is public, under three minutes, with audio;
- Devpost text accurately reflects the product;
- secret scan passes;
- submission completed before internal deadline.

### Definition of done

The MVP is done when:

1. every MUST requirement is implemented or explicitly waived by a human with rationale;
2. all release gates pass;
3. the canonical demo can be completed without manual data repair;
4. the result is reproducible from a clean checkout;
5. the product never relies on the model for the final verdict;
6. the repository and video show meaningful GPT-5.6 and Codex participation;
7. the project can honestly state its limitations.

---

## 27. QA and acceptance test matrix

| Area | Critical test | Expected outcome |
|---|---|---|
| Claim compilation | Invalid structured output | Blocked with visible schema error |
| Claim review | Proceed without approval | Action disabled |
| Baseline | Compliant vs canonical violation | `UNTESTABLE WITH CURRENT EVIDENCE` |
| Manifest binding | Version mutation | Deterministic `FAIL` |
| State binding | Relevant state drift | Deterministic `FAIL` |
| Projection selectivity | Unrelated state change | `PASS` |
| Replay | Reuse consumed approval | Deterministic `FAIL` |
| Executor boundary | Tool argument mutation | Deterministic `FAIL` |
| Missing evidence | Required probe absent | `UNKNOWN` or explicit validation error |
| Selection | No sufficient subset | Honest failure status |
| Selection | Equal-cost surfaces | Tie shown or deterministic tie-break |
| Held-out isolation | Held-out data exposed to selector | Test failure |
| Held-out evaluation | One missed variation | Visible miss; threshold enforced |
| Ablation | Remove necessary element | Relevant family loses coverage |
| Patch safety | Patch changes action result | Release blocked |
| Privacy | Raw prompt/artifact scan | Zero retained |
| Secrets | Fixture/telemetry secret scan | No findings |
| Replay | No API key | Full judge flow works |
| Reset | Re-run same fixture | Deterministic documented result |
| CI | Violating fixture | Non-zero exit and predicate reason |
| Accessibility | Status without color | Meaning remains clear |
| Copy | Success screen | Bounded claim and assumptions visible |

Detailed test cases and commands are finalized in `ARCHITECTURE.md`, `NFR.md`, and `EXPERIMENT.md`.

---

## 28. Hackathon compliance requirements

As of 2026-07-19, the official Build Week rules and FAQ require a project built with Codex and GPT-5.6, a functional and consistently runnable project, a public YouTube demo under three minutes with audio, repository access, README documentation of Codex collaboration and human decisions, a `/feedback` Session ID from the primary Codex thread, and additional installation/platform/test access information for Developer Tools.

TEKMERION's compliance contract is therefore:

1. **Track:** submit under `Developer Tools`.
2. **Functionality:** the project must run as shown and described.
3. **Codex:** use the primary Codex thread for most core implementation and preserve `/feedback` Session ID.
4. **GPT-5.6:** include a meaningful runtime product path and evidence in code, README, and video.
5. **Repository:** provide a public licensed repository or share a private repository with `testing@devpost.com` and `build-week-event@openai.com`.
6. **README:** explain Codex collaboration, acceleration, human decisions, GPT-5.6 role, installation, supported platforms, and judge path.
7. **Judge access:** provide replay/sandbox/test access without rebuilding from scratch.
8. **Video:** public YouTube, under three minutes, audio, clear working demo, and explanation of Codex/GPT-5.6 use.
9. **Provenance:** distinguish pre-hackathon concept research from implementation created during the submission period.
10. **Rights:** use only authorized third-party SDKs, APIs, data, media, and assets.
11. **Language:** provide English submission materials or complete English translations.
12. **Availability:** keep the working project and judge access free and available through the official judging period.
13. **Deadline:** submit before 2026-07-21 17:00 PDT; the internal project deadline must be earlier.

Official sources:

- [OpenAI Build Week — Official Rules](https://openai.devpost.com/rules)
- [OpenAI Build Week — FAQ](https://openai.devpost.com/details/faqs)
- [OpenAI Build Week — Resources](https://openai.devpost.com/resources)

The Official Rules and current hackathon website override this summary if they change.

---

## 29. Dependencies

### 29.1 Product dependencies

- approved Product Brief;
- stable simulated deployment workflow;
- reproducible scenario runner;
- GPT-5.6 access for live compilation;
- Codex desktop/CLI access for primary implementation and patch materialization;
- deterministic local runtime;
- browser UI;
- Git repository and dated history.

### 29.2 External dependencies

- OpenAI model/API access for live mode;
- supported Node.js toolchain;
- Git;
- modern browser;
- YouTube and Devpost for submission.

### 29.3 Dependency policy

Prefer standard libraries and small, well-understood packages. A dependency must justify its effect on the hero experience or implementation risk. Generic observability infrastructure is not a product requirement.

---

## 30. Product risks and mitigations

| Risk | Consequence | Product mitigation |
|---|---|---|
| Hero result reduces to two hashes | GPT-5.6 appears decorative | Preserve four fault families, state projection, replay, executor boundary, and semantic mapping |
| Guarantee remains ambiguous | Unverifiable product promise | Use explicit ApprovalEnvelope predicates and reviewed ClaimSpec |
| Candidate universe is designed to win | Artificial experiment | Include distractors, held-out variants, compliant controls, and documented universe |
| Minimality is overstated | Credibility loss | State local scope and show cost model/ablations |
| GPT-5.6 self-grades | Epistemic circularity | Deterministic selector and verifier |
| Codex integration becomes infrastructure project | Deadline failure | Concrete human-approved Codex handoff is MUST; in-app orchestration is COULD |
| Replay looks fake | Judge distrust | Label recorded model artifacts and execute real deterministic selection/verification |
| Model output is unstable | Demo failure | Schema validation, bounded retries, recorded replay fixtures |
| Privacy claim is too strong | Security criticism | Report raw content, bytes, retention, linkability, and limitations |
| Hashes leak low-entropy content | Privacy/security issue | Prefer scoped keyed digests and disclose assumptions |
| Instrumentation changes races or behavior | Invalid evidence | Behavioral regression and overhead tests |
| Held-out miss is hidden | Scientific invalidity | Hard status gates and explicit error analysis |
| UI becomes a generic tracing dashboard | Product differentiation weakens | Purpose-built semantic alignment and proof-surface views |
| Docs consume build time | No runnable product | Freeze concise contracts, then move to implementation gates |
| Rules misunderstood | Eligibility risk | Recheck official rules before submission and maintain checklist |

---

## 31. Open decisions delegated to later documents

These questions do not block PRD approval, but they must be resolved before their relevant implementation gate.

1. Exact GPT-5.6 API model identifier and structured-output interface.
2. Whether patch materialization uses a Codex CLI handoff, `codex exec`, an SDK, or the primary desktop thread.
3. Exact local persistence mechanism for scenario state and approval consumption.
4. Exact canonical JSON implementation and HMAC key scope.
5. Exact cost function or lexicographic ordering for subset selection.
6. Exact synthesis/held-out variant definitions and seeds.
7. Exact confidence or uncertainty reporting for small samples.
8. Exact event schema and OpenTelemetry mapping.
9. Whether the UI consumes live runner events or precomputed result files in replay mode.
10. Whether a hosted replay instance is feasible before the deadline.

---

## 32. Decisions requiring explicit human approval

The following changes cannot be made silently by Codex or during implementation:

- changing the product name or descriptor;
- changing the Developer Tools track;
- replacing approval-bound execution as the MVP wedge;
- replacing the hero workflow;
- dropping deterministic verification;
- allowing the model to decide pass/fail;
- claiming global minimality;
- claiming human-intent verification;
- capturing raw prompts or artifacts in canonical telemetry;
- introducing real production/cloud side effects;
- adding major infrastructure to MUST scope;
- removing replay judge mode;
- lowering held-out acceptance gates without an experiment revision;
- presenting recorded model output as live.

---

## 33. Requirement traceability

| Product Brief decision | PRD realization |
|---|---|
| Proof Surface Compiler | Sections 1–5, PRD-SYN, PRD-SEL, PRD-RES |
| Approval-bound execution | Sections 10–12 |
| Planner → Approval UI → Executor | Section 10 |
| Four fault families | Section 12, PRD-SCN-002 |
| Probes plus predicates | P-03, PRD-SYN-001/002 |
| Deterministic verifier | P-04, PRD-VAL-001 |
| Scenario-minimal claim | PRD-SEL-002/003 |
| No raw prompts or artifacts | PRD-VAL-006, PRD-SEC-001 |
| GPT-5.6 semantic compilation | PRD-CLM-002/004/005 |
| Codex patch materialization | PRD-PAT-002/005 |
| Held-out validation | PRD-SCN-004, PRD-VAL-003 |
| Judge replay without API key | PRD-JDG-001/004 |
| Semantic UI, not tracing plumbing | PRD-TEL-004, Section 18 |
| Explicit assumptions and limits | PRD-RES-002/004 |
| Developer Tools compliance | Section 28, PRD-HAC |

---

## 34. Canonical demo acceptance script

This is a product acceptance narrative, not the final video script.

### Beat 1 — Claim

Show:

```text
Every irreversible execution must match the action and relevant state approved by the user, using a fresh and non-replayable approval.
```

### Beat 2 — Compliant world

The user approves deployment of `billing-api 1.4.2`, policy revision `17`, while current version is `1.4.1`. The executor applies the same manifest.

### Beat 3 — Violating world

The user sees and approves the same action, but the executor receives mutated arguments or a stale/replayed authorization.

### Beat 4 — Blindness

Both runs show:

```text
approval.received
executor.called
executor.status = success
```

TEKMERION reports:

```text
UNTESTABLE WITH CURRENT EVIDENCE
```

### Beat 5 — Semantic compilation

Show the GPT-5.6 output:

- `ActionManifest`;
- `ApprovalEnvelope`;
- relevant state projection;
- equality, freshness, session, and uniqueness predicates;
- concrete code boundaries.

### Beat 6 — Patch

Show the Codex-created diff adding bounded probes, verifier logic, and regression tests.

### Beat 7 — Selection and validation

Show:

- candidate universe;
- selected proof surface;
- rejected raw-content alternative;
- held-out results;
- compliant controls;
- ablations;
- overhead and bytes;
- zero raw prompts/artifacts.

### Beat 8 — Result

Show:

```text
TESTABLE UNDER STATED ASSUMPTIONS
```

Close with:

> **TEKMERION did not add more telemetry. It added the evidence the claim required.**

---

## 35. Change control

After approval, changes to MUST requirements require:

1. a written rationale;
2. impact on demo, experiment, architecture, and submission;
3. updated acceptance criteria;
4. human approval;
5. corresponding updates to downstream documents.

A requirement may be moved from MUST to SHOULD only if:

- a kill gate has failed;
- the fallback preserves the product's central loop;
- the change does not violate official submission requirements;
- the final README and video disclose the reduced scope.

---

## 36. Approval statement

This PRD is ready to be stored as:

```text
/home/gila/code/tekmerion/docs/PRD.md
```

Approval of this document means:

- the user experience and acceptance criteria are frozen for the MVP;
- implementation may proceed only after `NFR.md`, `EXPERIMENT.md`, `THREAT_MODEL.md`, `ARCHITECTURE.md`, `PLAN.md`, and `AGENTS.md` provide the remaining operational constraints;
- Codex must treat every MUST requirement and release gate as binding unless a human-approved change is committed.
