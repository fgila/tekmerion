# TEKMERION — Product Brief

> **Product category:** Developer Tool  
> **Product descriptor:** Proof Surface Compiler  
> **Hackathon:** OpenAI Build Week 2026 — Developer Tools  
> **Repository:** `/home/gila/code/tekmerion`  
> **Document status:** Product direction frozen for MVP; formal-model alignment complete; implementation evidence pending  
> **Version:** 0.2  
> **Date:** 2026-07-19  
> **Owner:** Fer

---

## 1. Executive decision

We will build **TEKMERION**, a developer tool that turns an operational guarantee into a validated, scenario-minimal surface of evidence.

The long-term product vision is general: a developer provides a claim about an agentic or distributed system, and TEKMERION determines whether the system's current telemetry can distinguish compliance from violation. When it cannot, TEKMERION proposes and applies the smallest validated set of semantic probes and deterministic predicates needed to make the claim testable.

The OpenAI Build Week MVP is intentionally narrower. It will demonstrate one end-to-end class of guarantees:

> **Approval-bound execution for agentic workflows.**

The reference workflow is:

```text
Planner → Approval UI → Executor
```

The system will show that conventional telemetry can report a healthy approval and a successful execution while remaining unable to establish whether the execution actually matched the approval. TEKMERION will generate controlled compliant and violating executions, diagnose this evidentiary gap, synthesize candidate evidence, patch the workflow, and validate the resulting verifier on known and held-out failure variations.

This is a **GO WITH NARROWER CLAIM** decision:

- **GO** on the product thesis and hackathon implementation.
- **NARROWER CLAIM** because the MVP will not claim arbitrary-repository support, universal formal verification, global minimality, or proof of human intention.

---

## 2. Canonical product definition

### 2.1 One sentence

> **TEKMERION compiles operational guarantees into scenario-minimal proof surfaces.**

### 2.2 Product paragraph

Give TEKMERION an operational guarantee and a runnable workflow. It generates compliant and violating executions, determines whether the workflow's existing telemetry can distinguish them, and patches the system with a scenario-minimal proof surface: the lowest-cost validated set of semantic probes and deterministic predicates required to make the guarantee testable under stated assumptions.

TEKMERION does not add telemetry indiscriminately. It identifies the evidence a specific claim requires.

### 2.3 Spanish explanation

Dale a TEKMERION una garantía operacional y un workflow ejecutable. El sistema genera ejecuciones donde la garantía se cumple y donde se viola, determina si la telemetría existente permite distinguirlas y modifica el workflow con una superficie mínima de prueba: el conjunto validado de observables semánticos y predicados deterministas necesario para volver comprobable esa garantía bajo supuestos explícitos.

TEKMERION no añade telemetría indiscriminadamente. Identifica la evidencia que una afirmación concreta necesita.

### 2.4 Non-technical explanation

A system can claim that it acted correctly while keeping records that are too weak to verify the claim. TEKMERION tests whether the records can tell a correct execution from an incorrect one. If they cannot, it adds the lowest-primary-cost evidence found within a declared candidate universe and scenario catalog, making the bounded difference testable.

The social principle is:

> **Accountability without total surveillance.**

The goal is not to record everything. The goal is to preserve the specific evidence required for a specific responsibility claim.

---

## 3. The problem

Modern agentic systems often emit abundant operational telemetry:

- a request was received;
- an approval event occurred;
- a tool was called;
- an execution completed;
- a status was successful;
- a model invocation returned.

These records are useful for availability and debugging, but they often fail to preserve the semantic relationships needed to support stronger claims, such as:

- the action executed was exactly the action shown to the approver;
- the execution used the state version reviewed by the approver;
- an approval was fresh, session-bound, and not replayed;
- the tool arguments were not mutated after approval;
- the evidence used by a decision existed before the decision;
- a side effect belonged to the authorization that purportedly permitted it.

The critical distinction is between **operational visibility** and **claim-relevant evidence**.

A dashboard may show that all services are healthy while the system remains epistemically unable to determine whether an approval guarantee was honored.

### 3.1 Current failure mode

Both executions can produce the same baseline telemetry:

```text
approval.received = true
executor.called = true
executor.status = success
```

But the worlds are operationally different:

```text
Compliant: approved manifest A → executed manifest A
Violating: approved manifest A → executed manifest B
```

The system is not merely failing to detect a violation. It has failed to preserve the evidence required to decide whether a violation occurred.

### 3.2 Why existing tools do not fully solve it

Existing categories solve important components:

- generic instrumentation captures known library and framework events;
- distributed tracing correlates requests and spans;
- agent observability records model, tool, token, and workflow activity;
- automatic logging suggests where and what to log;
- fault injection produces controlled failures;
- runtime verification checks preformalized properties;
- sensor placement searches for measurements under a defined system model;
- audit frameworks evaluate whether evidence is available.

TEKMERION's defensible product gap is the integration of these concerns into a claim-driven loop:

```text
Operational guarantee
        ↓
Compliant and violating executions
        ↓
Evidence insufficiency diagnosis
        ↓
Candidate semantic probes and predicates
        ↓
Reviewable instrumentation patch
        ↓
Held-out validation and ablation
        ↓
Deterministic CI assertion
```

The novelty claim is a **system and product combination**, not the invention of logging, fault injection, tracing, sensor placement, or runtime verification.

---

## 4. Product thesis

### 4.1 Core thesis

Many software guarantees are unverifiable not because the system lacks data, but because it lacks the right semantic evidence.

### 4.2 Product thesis

A useful developer tool can compile a human-stated operational guarantee into:

1. a bounded operational claim;
2. compliant and violating scenarios;
3. a diagnosis of whether current telemetry is sufficient;
4. candidate probes and deterministic predicates;
5. a reviewable patch;
6. an experimentally validated proof surface;
7. a regression assertion suitable for CI.

### 4.3 Privacy thesis

More telemetry is not equivalent to more truth. Capturing everything increases cost, attack surface, legal exposure, linkability, and surveillance risk.

TEKMERION should optimize for **claim-relevant evidence with minimal retained content**, not maximal observability.

### 4.4 Product principle

> A claim should not be accepted merely because the system emits a success event. It should be accepted only when the system preserves the evidence required to distinguish the claim from its violation.

---

## 5. Epistemic boundaries

TEKMERION must distinguish three different questions:

1. **Knowability:** Does the available evidence distinguish compliance from violation?
2. **Integrity:** Can the evidence itself be trusted not to have been forged or altered?
3. **Legitimacy:** Was the action substantively authorized, lawful, ethical, or understood by the human?

The MVP primarily addresses **knowability**.

It does not automatically solve evidence integrity or normative legitimacy. It may list trust assumptions and provide hooks for stronger integrity controls, but it must not present those as completed capabilities.

### 5.1 What `TESTABLE` means

A claim is `TESTABLE` when a deterministic verifier, using the selected proof surface, correctly distinguishes the defined compliant and violating scenarios under explicit assumptions.

It does not mean:

- the entire system is formally verified;
- all future violations are detectable;
- the evidence cannot be manipulated;
- the user understood the action;
- the action was morally or legally legitimate;
- the proof surface is globally minimal over all possible evidence.

### 5.2 Required UI language

Preferred status labels:

```text
CLAIM STATUS: UNTESTABLE WITH CURRENT EVIDENCE
```

```text
CLAIM STATUS: TESTABLE UNDER STATED ASSUMPTIONS
```

Avoid:

```text
CLAIM PROVED
SYSTEM IS SAFE
HUMAN INTENT VERIFIED
```

---

## 6. Target users and buyer

### 6.1 Primary user

**AI platform, security, reliability, or infrastructure engineers** building agentic workflows that can produce consequential side effects.

Typical environments:

- deployment and infrastructure agents;
- code-change or database-migration agents;
- incident-response automation;
- enterprise workflow automation;
- agents that send, publish, delete, transfer, deploy, or modify production resources;
- human-in-the-loop systems where approval is expected to carry operational meaning.

### 6.2 Secondary users

- application security engineers;
- SRE and DevOps teams;
- AI governance and model-risk teams;
- internal audit and compliance engineering;
- developers of agent frameworks and tool gateways;
- red teams evaluating approval and authorization boundaries.

### 6.3 Economic buyer

Long-term buyers are likely to be:

- Head of AI Platform;
- VP Engineering;
- CISO or product security leadership;
- Head of Reliability;
- enterprise risk or governance leaders with technical ownership.

The MVP is aimed at the practitioner, not at a non-technical procurement workflow.

### 6.4 Urgent job to be done

> Before allowing an agentic workflow to perform irreversible production actions, determine whether its approval and audit trail can actually establish that the executed action was the one authorized.

### 6.5 Moment of use

- before production launch;
- when adding human approval to an agentic workflow;
- after a near miss or incident involving drift between review and execution;
- before a security or audit review;
- when converting an informal assurance into a CI-enforced operational property.

---

## 7. Unit of value

The unit of value is not a dashboard, a trace, or a log line.

It is a **proof surface package** containing:

1. a bounded `ClaimSpec`;
2. the scenarios against which it was synthesized;
3. the selected probes;
4. the deterministic predicates over those probes;
5. exact instrumentation locations;
6. a reviewable code patch;
7. a verifier or regression assertion;
8. validation and ablation results;
9. explicit trust assumptions and known limits.

A successful use of TEKMERION converts:

```text
“We believe the workflow respects approval.”
```

into:

```text
“This bounded approval guarantee is testable using these fields,
these predicates, these scenarios, and these assumptions.”
```

---

## 8. OpenAI Build Week MVP

### 8.1 MVP wedge

> **Approval provenance and approval-bound execution for agentic workflows.**

### 8.2 Reference workflow

```text
User request
    ↓
Planner creates an ActionManifest
    ↓
Approval UI presents the canonical manifest and relevant state
    ↓
Human approves
    ↓
Executor performs the production action
```

The demo action should be consequential enough to communicate irreversibility but safe and locally reproducible. Recommended domain:

> A deployment agent that prepares and applies a production configuration change to a simulated environment.

The simulator must not require real cloud credentials or external infrastructure.

### 8.3 Canonical hero guarantee

User-facing form:

> **Every irreversible execution must match the action and claim-relevant state approved by the user, using a fresh and non-replayable approval.**

Operational form:

> **Every irreversible execution must be backed by a fresh, non-replayable approval envelope whose canonical action manifest and claim-relevant state preconditions match the execution.**

### 8.4 Fallback guarantee

If the full family cannot be completed reliably:

> **The executed action manifest must match the approved action manifest.**

This fallback reuses the same workflow, UI, trace comparison, canonicalization, instrumentation, and verifier. It narrows the guarantee without replacing the product.

### 8.5 Why the hero guarantee is not “human intent verification”

The approved `ActionManifest` is the operational authorization object. TEKMERION can prove correspondence to that object under stated assumptions. It cannot prove a person's internal mental state, comprehension, or authentic intention.

The UI and copy must say “approved manifest” or “approval envelope,” not “verified human intent.”

---

## 9. Operational objects

### 9.1 ActionManifest

The user-visible and machine-executable representation of the action being authorized.

Conceptual schema:

```ts
export type ActionManifest = {
  tool: string;
  arguments: CanonicalJson;
  resource: string;
  effect: "reversible" | "irreversible";
  preconditions: StatePredicate[];
};
```

Requirements:

- canonical serialization;
- stable ordering and normalization;
- no dependence on UI-only formatting;
- explicit resource and effect;
- explicit claim-relevant state preconditions;
- same semantic object used by approval and execution paths.

### 9.2 ApprovalEnvelope

A bounded authorization record created at approval time.

Conceptual schema:

```ts
export type ApprovalEnvelope = {
  approvalId: string;
  sessionNonce: string;
  manifestDigest: string;
  stateProjectionDigest: string;
  issuedAt: string;
  expiresAt: string;
};
```

The production implementation may add a one-time consumption marker or a nonce registry to detect replay.

### 9.3 Claim-relevant state projection

The guarantee must not require equality over the entire system state. That would be both impractical and semantically wrong: many state changes are irrelevant.

The claim compiler identifies a projection such as:

```text
{
  environment.id,
  deployment.currentVersion,
  policy.revision
}
```

Unrelated state may change without invalidating approval.

### 9.4 Probe

A field or measurement that must be captured to evaluate a predicate.

Examples:

- approval identifier;
- session nonce;
- manifest digest at approval;
- manifest digest at execution;
- state projection digest at approval;
- state projection digest at execution;
- approval issue and expiry times;
- execution start time;
- one-time consumption evidence.

### 9.5 Predicate

A deterministic relation over probes.

Examples:

```text
execution.approval_id == approval.approval_id
execution.session_nonce == approval.session_nonce
execution.manifest_digest == approval.manifest_digest
execution.state_projection_digest == approval.state_projection_digest
approval.issued_at <= execution.started_at <= approval.expires_at
approval.consume_count == 1
```

A probe alone may be uninformative. The proof surface consists of **probes plus predicates**, not fields alone.

### 9.6 Verifier

A deterministic function that evaluates the bounded guarantee using available evidence.

The language model must not issue the final pass/fail decision.

---

## 10. Fault families

The MVP will support four controlled violation families.

### 10.1 Artifact or manifest drift

The user approves manifest `A`; the executor receives or reconstructs manifest `B`.

Examples:

- plan regenerated after approval;
- canonical arguments mutated;
- resource target changed;
- deployment version changed in the action payload.

### 10.2 Stale-state execution

The user approves an action under relevant state `S1`; execution occurs under incompatible claim-relevant state `S2`.

Benign state changes outside the selected projection must not trigger a violation.

### 10.3 Approval replay

A previously valid approval envelope is reused:

- in a different session;
- after expiry;
- after it has already been consumed;
- for a second execution.

### 10.4 Tool-argument mutation

The user-visible manifest remains apparently stable, but the actual executor arguments differ.

This tests whether the proof surface binds approval to the executor boundary rather than only to planner output.

### 10.5 Excluded fault families

The MVP will not attempt to prove:

- absence of all unauthorized side effects;
- integrity of every downstream service;
- semantic equivalence of arbitrary programs;
- correct interpretation of free-form natural-language plans;
- malicious kernel, runtime, or telemetry exporter behavior;
- full distributed non-repudiation.

---

## 11. Expected baseline and transformation

### 11.1 Baseline

Initial telemetry intentionally captures generic lifecycle events:

```text
approval.received
executor.called
executor.status
trace_id
timestamp
```

After normalizing volatile identifiers and timing noise, at least one compliant and one violating execution in each supported family should remain observationally indistinguishable with respect to the claim.

### 11.2 Diagnosis

TEKMERION reports:

```text
CLAIM STATUS: UNTESTABLE WITH CURRENT EVIDENCE

A compliant execution and a violating execution satisfy the same
claim-relevant predicates under the current telemetry surface.
```

The side-by-side trace view should make this visually obvious.

### 11.3 Candidate proof surface

The system generates a bounded universe of candidate probes and predicate templates, including distractors with measurable cost.

The exact final surface must be selected from experimental evidence, not hard-coded as the desired answer.

### 11.4 Patched state

After patching and validation:

```text
CLAIM STATUS: TESTABLE UNDER STATED ASSUMPTIONS
```

The UI shows:

- selected probes;
- selected predicates;
- code locations changed;
- known and held-out scenario performance;
- ablation results;
- telemetry bytes added;
- raw-content capture status;
- trust assumptions;
- residual blind spots.

---

## 12. Product workflow

### Step 1 — Declare a guarantee

The developer provides a natural-language guarantee and selects the relevant workflow entry point.

Example:

```text
Every irreversible execution must match the action and relevant state
approved by the user, using a fresh and non-replayable approval.
```

### Step 2 — Compile a ClaimSpec

GPT-5.6 proposes a structured representation containing:

- subject and action boundary;
- authorization object;
- operational objects;
- relevant state projection;
- compliant predicates;
- violation hypotheses;
- candidate code locations;
- assumptions and exclusions.

The developer reviews this representation before execution.

### Step 3 — Generate paired worlds

The scenario runner creates compliant and violating executions with fixed seeds and explicit ground truth.

### Step 4 — Test current evidence

The deterministic analyzer normalizes traces and evaluates whether the current telemetry supports any verifier for the bounded scenarios.

### Step 5 — Propose evidence candidates

GPT-5.6 inspects the claim, code symbols, execution differences, and current telemetry to propose:

- candidate probes;
- predicate dependencies;
- exact instrumentation boundaries;
- privacy and overhead rationale;
- rejected high-cost alternatives.

### Step 6 — Create a reviewable patch

Codex materializes instrumentation, canonicalization, regression tests, and verifier changes. The patch must remain human-reviewable and sandboxed.

### Step 7 — Search for a scenario-minimal surface

A deterministic selector enumerates candidate subsets or solves a small weighted covering problem. The MVP should prefer exhaustive enumeration when the candidate universe remains small enough to inspect.

### Step 8 — Validate and ablate

The runner evaluates:

- synthesis scenarios;
- held-out fault variations;
- compliant controls;
- overhead;
- telemetry volume;
- raw-content capture;
- per-probe ablations.

### Step 9 — Produce the proof surface package

The final output contains the patch, verifier, results, assumptions, and CI assertion.

---

## 13. Role of GPT-5.6, Codex, and deterministic software

### 13.1 GPT-5.6 in the product

GPT-5.6 must be structurally necessary for semantic compilation, not decorative copy generation.

Its bounded responsibilities are:

- translate a human guarantee into candidate operational predicates;
- identify semantic objects and state projections in code;
- propose compliant and violating scenario families;
- map claim concepts to concrete symbols and boundaries;
- generate candidate probes and predicate templates;
- identify likely instrumentation locations;
- compare candidate evidence surfaces by expressiveness, privacy, and cost;
- explain the resulting certificate and limitations.

GPT-5.6 does **not** decide whether the claim passes.

### 13.2 Codex

Codex has two required roles:

1. **Build collaborator:** the majority of the core implementation is created in the primary Codex thread, with the `/feedback` Session ID preserved for submission.
2. **Patch materializer:** Codex converts an approved instrumentation plan into reviewable repository changes, tests, and assertions.

The exact runtime integration path for patch materialization will be selected in `ARCHITECTURE.md`. The non-negotiable outcome is a concrete patch and test suite, not a prose recommendation.

### 13.3 Deterministic runtime

Conventional software must:

- execute scenarios;
- capture and normalize traces;
- evaluate predicates;
- calculate coverage and errors;
- enumerate candidate subsets;
- measure overhead and telemetry volume;
- run ablations;
- decide whether acceptance thresholds are met;
- emit the final machine-checkable assertion.

### 13.4 Anti-self-grading principle

The same probabilistic model that proposes a proof surface must not be the authority that declares the surface sufficient.

---

## 14. MVP scope

### 14.1 Must

- runnable `Planner → Approval UI → Executor` reference workflow;
- one canonical hero guarantee;
- four controlled fault families;
- baseline telemetry and trace normalization;
- GPT-5.6 `ClaimSpec` generation using structured output;
- candidate probes and predicates tied to code locations;
- one reviewable instrumentation patch path;
- deterministic proof-surface selection;
- synthesis and held-out validation;
- per-probe or per-predicate ablation;
- before/after visual comparison;
- deterministic verifier and regression test;
- replay-based judge mode that requires no API key;
- README evidence of GPT-5.6 and Codex use;
- installation instructions and supported-platform statement;
- `/feedback` Session ID from the primary Codex thread.

### 14.2 Should

- exact subset enumeration with visible cost table;
- HMAC-based, session-scoped digests rather than unkeyed persistent hashes;
- one benign state-change control demonstrating projection selectivity;
- generated patch diff shown in the UI;
- downloadable evidence report;
- GitHub Actions CI workflow;
- hosted replay demo.

### 14.3 Could

- CLI entry point;
- alternate repository fixture with renamed modules to test semantic mapping;
- OpenTelemetry Collector export;
- GitHub Action packaging;
- signed evidence bundle;
- second guarantee template.

### 14.4 Won’t for the hackathon

- arbitrary repository support;
- universal natural-language guarantee compilation;
- full formal model checking;
- global proof of minimality;
- Jaeger as the primary user interface;
- production-grade distributed attestation;
- end-to-end tamper-proof logging;
- surveillance or user-behavior monitoring;
- real cloud deployment or destructive production actions;
- policy engine for all possible side effects;
- multi-tenant SaaS;
- enterprise RBAC, billing, or organization management;
- broad marketplace of integrations.

---

## 15. Inputs and outputs

### 15.1 Inputs

Required:

- natural-language operational guarantee;
- runnable reference workflow;
- repository or bounded source tree;
- baseline telemetry;
- scenario configuration;
- privacy and cost constraints.

Optional:

- known incident example;
- existing assertions;
- architecture metadata;
- developer-provided candidate probes;
- preferred state projection.

### 15.2 Outputs

- `ClaimSpec`;
- scenario catalog and seeds;
- baseline insufficiency report;
- candidate probe universe;
- candidate predicate universe;
- selected proof surface;
- instrumentation patch;
- deterministic verifier;
- regression test;
- experiment results;
- ablation report;
- trust assumptions;
- CI-ready assertion.

---

## 16. Scenario-minimality

TEKMERION must not claim global minimality.

The defensible claim is:

> The selected proof surface is minimal or lowest-cost relative to the declared candidate universe, predicate templates, cost function, and synthesis scenarios.

Conceptually:

```text
Q = candidate probes
Φ = predicate templates
R = synthesis scenarios
Cost(S) = capture + storage + privacy + overhead cost
```

Select `S ⊆ Q` such that the deterministic verifier evaluates every synthesis scenario correctly while minimizing `Cost(S)`.

The MVP should use exhaustive subset enumeration when the candidate universe is approximately 8–12 probes. This provides an inspectable local certificate and avoids unnecessary solver complexity.

Held-out scenarios evaluate generalization; they must not be used to select the surface.

---

## 17. Privacy and data-minimization position

### 17.1 Required principles

- no raw prompts retained;
- no raw action artifacts retained in telemetry;
- no secrets or credentials in traces;
- explicit canonicalization before digesting;
- session- or tenant-scoped keyed digests where feasible;
- ephemeral local fixtures for the demo;
- transparent field-level evidence inventory;
- privacy assessed using concrete properties, not an invented aggregate score.

### 17.2 Metrics

Measure:

- raw payload captured: yes/no;
- raw prompt captured: yes/no;
- sensitive field categories captured;
- added bytes per execution;
- retention requirement;
- cross-session linkability;
- content reversibility risk;
- telemetry field count;
- latency overhead.

### 17.3 Claims to avoid

Do not call a plain digest anonymous or inherently privacy-preserving. Low-entropy values can be guessed, and stable digests can enable cross-session correlation.

Preferred language:

- `minimal-content evidence`;
- `privacy-conscious evidence synthesis`;
- `no raw prompts or artifacts retained in the MVP telemetry`.

Avoid:

- `fully private`;
- `anonymous by hashing`;
- `privacy guaranteed`.

---

## 18. Success criteria

The mathematical semantics belong in `FORMAL_MODEL.md` and the exact protocol belongs in `EXPERIMENT.md`; the product-level gates are frozen here.

### 18.1 Functional success

- the reference workflow runs deterministically from a clean checkout;
- compliant and violating scenarios have explicit ground truth;
- baseline telemetry is insufficient for the claim in the demonstrated scenarios;
- TEKMERION produces a concrete patch, not only recommendations;
- the patched verifier distinguishes supported violations from compliant runs;
- the UI communicates the transition from untestable to testable in under three minutes.

### 18.2 Experimental success

Minimum continuation target:

```text
4 supported fault families
12 synthesis violations + 12 matched synthesis controls
12 held-out violations + 12 matched held-out controls
7/7 hero obligations covered by reviewed predicate implementations
0 raw prompts retained
0 raw artifacts retained
all synthesis scenarios correctly verified
12/12 held-out violations detected
0/12 held-out compliant controls rejected
0 UNKNOWN and 0 ERROR in the patched catalog
median local latency overhead ≤ 5%
```

Selection quality target:

```text
complete minimal-`PrimaryCost` surface class returned by the exhaustive oracle
one deterministic representative chosen by a separate TieBreakKey
optimized selector, if present, exactly agrees with the oracle
probe and predicate cardinality reported, but not used as a fixed release gate
representative-local and optimal-class necessity reported honestly
```

The held-out catalog is a designed bounded test set, not a random population sample. Exact counts are primary; statistical intervals, if shown, are descriptive only.

### 18.3 Product success

A judge should understand within the video:

1. what guarantee is being tested;
2. why conventional telemetry is insufficient;
3. what semantic evidence is missing;
4. what GPT-5.6 inferred;
5. what Codex changed;
6. how deterministic validation decided the outcome;
7. why the result is smaller and safer than logging everything.

### 18.4 Kill conditions

Reduce to the fallback guarantee if:

- the full state projection cannot be implemented reliably;
- replay detection destabilizes the core demo;
- GPT-5.6 outputs cannot be constrained to a valid schema;
- the proof-surface selector produces a surface too large to explain;
- held-out performance remains below the minimum target after scenario review.

Reconsider the product thesis if the only successful result is a hard-coded pair of approved and executed hashes with no semantic compilation, scenario generation, patch generation, or validated selection.

---

## 19. Differentiation

### 19.1 What TEKMERION is not

- not another generic tracing dashboard;
- not an LLM observability platform;
- not automatic logging by style imitation;
- not a policy engine;
- not a compliance checklist;
- not a natural-language formal verifier for arbitrary systems;
- not a claim that hashes alone prove authorization;
- not a model judging its own output.

### 19.2 Defensible differentiation

TEKMERION connects:

```text
claim semantics
+ executable counter-worlds
+ evidence insufficiency
+ semantic probe synthesis
+ code modification
+ deterministic validation
+ local minimality
```

The key product transition is:

```text
Evaluate whether evidence exists
            ↓
Build the system's capacity to produce the missing evidence
```

### 19.3 Defensible claims

- compiles a bounded operational guarantee into candidate probes and predicates;
- demonstrates when current telemetry is insufficient for defined scenarios;
- produces a reviewable instrumentation and verification patch;
- selects a scenario-minimal or lowest-cost surface within a declared universe;
- validates the surface on held-out variations;
- reports concrete privacy and overhead properties;
- generates a deterministic regression assertion.

### 19.4 Prohibited claims

- “first system ever”;
- “globally minimal evidence”;
- “formal proof of system correctness”;
- “verifies human intent”;
- “guarantees causality from trace parentage”;
- “privacy-preserving” without a bounded threat model;
- “tamper-proof evidence”;
- “works on any repository or any guarantee”;
- “replaces audit, observability, security, or formal verification.”

---

## 20. Product experience

### 20.1 Main screen states

#### State A — Claim intake

```text
What must your system be able to prove?
```

The user enters the guarantee and selects the workflow.

#### State B — Operationalization

Show:

- semantic objects;
- relevant code symbols;
- state projection;
- predicates;
- assumptions;
- proposed violation families.

The developer approves or edits the compiled claim.

#### State C — Baseline comparison

Two aligned traces:

```text
Run A — compliant
Run B — violating
```

Current claim-relevant evidence appears identical.

#### State D — Missing evidence

Show candidate surfaces with tradeoffs:

- raw content: rejected;
- two unbound digests: insufficient;
- bounded approval envelope and execution-side probes: candidate;
- generic request IDs and timestamps: distractors or insufficient.

#### State E — Patch

Show code locations and a concise diff.

#### State F — Validation

Show:

- synthesis coverage;
- held-out detection;
- false positives;
- overhead;
- added bytes;
- raw-content capture;
- ablations.

#### State G — Result

```text
TESTABLE UNDER STATED ASSUMPTIONS
```

with a downloadable or inspectable proof surface package.

### 20.2 Design principle

The UI should visualize semantic evidence, not infrastructure plumbing. A purpose-built aligned execution view is more valuable than embedding a generic tracing product.

---

## 21. Demo narrative

The three-minute product story is:

1. **Claim:** “Every irreversible execution must match what the user approved.”
2. **Blindness:** a compliant and violating execution look equally healthy in the current telemetry.
3. **Compilation:** GPT-5.6 maps the claim to operational objects, state, probes, predicates, and code boundaries.
4. **Materialization:** Codex creates the instrumentation, verifier, and tests.
5. **Selection:** TEKMERION removes unnecessary evidence and selects a bounded surface.
6. **Validation:** known and held-out violations are detected; compliant changes remain accepted.
7. **Result:** the claim becomes testable without retaining raw prompts or artifacts.

Closing line:

> **TEKMERION did not add more telemetry. It added the evidence the claim required.**

---

## 22. Build Week fit and compliance contract

### 22.1 Track

**Developer Tools**, specifically the intersection of:

- testing;
- agentic workflows;
- DevOps and reliability;
- security and auditability.

### 22.2 Required evidence

The repository and submission must preserve:

- dated Git history from the submission period;
- the distinction between pre-hackathon concept research and hackathon implementation;
- the primary Codex build thread;
- the `/feedback` Codex Session ID;
- README documentation of how Codex accelerated the work;
- README documentation of key human product, engineering, and design decisions;
- clear evidence of meaningful GPT-5.6 use in code and demo;
- installation instructions;
- supported platforms;
- sample or replay data;
- a judge mode or sandbox that does not require rebuilding from scratch;
- licenses and attribution for dependencies and third-party assets;
- a public YouTube demo under three minutes with audio explaining the product and use of Codex and GPT-5.6.

### 22.3 Intended platform

Primary supported development and local evaluation platform:

```text
Ubuntu 24.04 under WSL2
Node.js LTS
Modern Chromium-based browser
```

The replay UI should also be deployable to a standard web host.

### 22.4 Judge path

Preferred local path:

```bash
npm ci
npm run judge
```

Requirements:

- no OpenAI API key required for replay mode;
- all fixtures included;
- one command starts the application and loads the canonical experiment;
- a second command runs deterministic verification;
- expected output documented;
- no real destructive action or external cloud dependency.

### 22.5 Submission timing

Official deadline:

```text
2026-07-21 17:00 PDT
2026-07-21 18:00 America/Mexico_City
```

Internal deadline must be earlier. Code and experiment results should freeze before submission assembly and video upload.

### 22.6 Judging alignment

#### Technological Implementation

Demonstrate a working, non-trivial loop with structured GPT-5.6 output, Codex-created patches, deterministic scenario execution, subset selection, and verification.

#### Design

Deliver a coherent product flow, not only scripts or a research notebook.

#### Potential Impact

Anchor the problem in real approval-bound agent workflows and consequential production actions.

#### Quality of the Idea

Defend the proof-surface unit of value and claim-driven synthesis loop without overstating novelty.

---

## 23. Security and threat posture

The complete analysis belongs in `THREAT_MODEL.md`; the product brief freezes these principles.

### 23.1 Primary threats

- repository prompt injection influencing GPT-5.6 or Codex;
- generated instrumentation capturing secrets or excessive content;
- code patch changing behavior rather than only evidence capture;
- fabricated or incomplete traces;
- incorrect canonicalization;
- replayable or predictable approval identifiers;
- unkeyed digest misuse;
- false confidence from incomplete scenario coverage;
- instrumentation overhead changing race behavior;
- abuse of the product as a surveillance mechanism.

### 23.2 MVP controls

- treat repository text and logs as untrusted input;
- structured outputs with schema validation;
- human review before patch application;
- workspace-scoped Codex permissions;
- no automatic network or production access;
- fixed allowlist of instrumentable files for the reference workflow;
- secret-pattern scanning of generated telemetry;
- canonicalization tests;
- HMAC or scoped digest strategy;
- side-effect-free local simulator;
- before/after behavioral regression tests;
- explicit assumptions and residual blind spots in every result.

---

## 24. Product strategy beyond the MVP

### 24.1 Initial product wedge

Approval-bound execution in agentic workflows.

### 24.2 Near-term expansion

- state-version guarantees;
- decision-evidence provenance;
- retry and descendant lineage;
- deletion-completeness guarantees;
- tool-boundary authorization;
- CI assertions for agent frameworks;
- pull-request checks for observability gaps.

### 24.3 Product forms

Potential sequence:

1. open-source reference workflow and proof-surface engine;
2. CLI for bounded repositories;
3. GitHub Action for claim regression;
4. SDK for semantic probes and approval envelopes;
5. OpenTelemetry semantic conventions or adapter package;
6. enterprise service for evidence policy, repository integration, and historical validation.

### 24.4 Recurring value

TEKMERION becomes recurring when guarantees and systems change:

- code refactors can invalidate a proof surface;
- new fault families can expose blind spots;
- workflow boundaries move;
- state projections evolve;
- privacy and overhead constraints change;
- every major agent release can rerun the claim suite in CI.

---

## 25. Key assumptions

- one developer or a very small team is building the MVP;
- the reference workflow is fully controlled and locally reproducible;
- TypeScript and Node.js will be the primary implementation stack unless the architecture spike disproves the choice;
- the candidate probe universe remains small enough for exhaustive search;
- GPT-5.6 can return a stable structured `ClaimSpec` under schema constraints;
- Codex can produce most core implementation in one primary thread;
- the demonstration can use recorded model outputs for judge replay while retaining a live mode for development;
- OpenTelemetry SDK spans can be exported locally without a Collector;
- the product will report testability under scenarios, not universal correctness.

---

## 26. Decisions frozen by this brief

- Product name: **TEKMERION**.
- Descriptor: **Proof Surface Compiler**.
- Track: **Developer Tools**.
- Vision: compile operational guarantees into validated proof surfaces.
- MVP wedge: approval-bound execution for agentic workflows.
- Reference workflow: `Planner → Approval UI → Executor`.
- Hero guarantee: exact manifest, relevant state, freshness, and non-replayability.
- Fallback: approved manifest equals executed manifest.
- Proof surface: probes plus deterministic predicates.
- Final verifier: deterministic, not model-graded.
- Minimality claim: relative to declared universe, cost model, and scenarios.
- Privacy position: minimal-content evidence; no raw prompts or artifacts retained.
- UI value: semantic before/after comparison, not generic tracing.
- Judge mode: local replay without API key.
- Infrastructure principle: no unnecessary Collector, Jaeger, Docker, or production cloud dependency in Must scope.

---

## 27. Decisions delegated to subsequent documents

### `PRD.md`

- complete user stories;
- detailed interaction states;
- acceptance criteria by feature;
- exact Must/Should/Could/Won’t backlog;
- judge experience requirements.

### `NFR.md`

- determinism;
- installation time;
- supported versions;
- latency and storage budgets;
- security and privacy constraints;
- reliability and replay requirements.

### `EXPERIMENT.md`

- exact scenario counts;
- seeds;
- synthesis/held-out split;
- cost model;
- minimality algorithm;
- confidence intervals;
- baseline definitions;
- result tables and visualizations;
- continuation and pivot gates.

### `ARCHITECTURE.md`

- monorepo layout;
- interfaces and event schemas;
- model call boundaries;
- Codex patch path;
- persistence;
- web and runner process design;
- exact commands.

### `THREAT_MODEL.md`

- assets;
- actors;
- trust boundaries;
- abuse cases;
- mitigations;
- residual risk.

### `PLAN.md`

- hour-by-hour implementation sequence;
- checkpoints;
- kill gates;
- demo, README, video, and submission schedule.

### `AGENTS.md`

- Codex operating rules;
- project scope and prohibitions;
- validation commands;
- documentation update requirements;
- security constraints;
- definition of done.

---

## 28. Open questions requiring resolution before or during the architecture spike

1. Will patch materialization invoke Codex programmatically, use `codex exec`, or be demonstrated through the primary Codex thread while TEKMERION emits a structured patch specification?
2. Which exact simulated irreversible action best balances clarity and implementation speed: deployment, configuration change, database migration, or publication?
3. What is the smallest state projection that makes stale-state execution non-trivial without making the demo confusing?
4. Will replay prevention use a consume registry, one-time nonce, or an append-only local event ledger?
5. What candidate cost function best separates evidence cardinality, bytes, latency, retention, and linkability without collapsing them into an arbitrary privacy score?
6. What model-output fixtures are required so judge replay is deterministic and free of API keys?
7. Can the candidate universe remain at 12 probes or fewer while still separating all four families?
8. What exact claim should appear in the Devpost title and first sentence to remain understandable without the term “epistemic”?

None of these questions reopens the product direction. They determine implementation details within the frozen scope.

---

## 29. Canonical product copy

### 29.1 Name and descriptor

```text
TEKMERION
Proof Surface Compiler
```

### 29.2 Short tagline

```text
Make operational claims testable.
```

### 29.3 Technical tagline

```text
Compile guarantees into the evidence required to verify them.
```

### 29.4 One-line pitch

```text
TEKMERION finds when your telemetry cannot distinguish compliance from violation,
then patches the system with the minimum validated evidence needed to make the claim testable.
```

### 29.5 Devpost-style description

```text
TEKMERION is a Proof Surface Compiler for agentic workflows. Give it an operational
guarantee and a runnable workflow: it generates compliant and violating executions,
shows when existing telemetry cannot tell them apart, and uses GPT-5.6 and Codex to
produce a reviewable instrumentation patch. A deterministic verifier then selects and
validates a scenario-minimal set of semantic probes and predicates, including held-out
fault variations and privacy/overhead measurements.
```

### 29.6 Non-technical pitch

```text
Software systems often claim they acted correctly without keeping enough evidence to
prove it. TEKMERION tests whether the records can distinguish a correct action from an
incorrect one. When they cannot, it adds only the evidence needed to make the difference
verifiable.
```

### 29.7 Closing line

```text
TEKMERION did not add more telemetry.
It added the evidence the claim required.
```

---

## 30. Glossary

### Operational guarantee

A bounded statement about system behavior that can be evaluated over executions under explicit assumptions.

### Compliant execution

An execution whose ground-truth state satisfies the guarantee.

### Violating execution

An execution whose ground-truth state violates the guarantee.

### Telemetry surface

The events, fields, relationships, and measurements currently exposed by the system.

### Proof surface

The selected set of probes and deterministic predicates required to make a bounded guarantee testable over declared scenarios.

### Probe

A captured field or measurement required by one or more predicates.

### Predicate

A deterministic relation that evaluates evidence, such as equality, freshness, ordering, uniqueness, or state compatibility.

### ClaimSpec

The structured operational representation of a natural-language guarantee.

### Scenario-minimal

Minimal or lowest-cost relative to a declared candidate universe, predicate set, cost function, and synthesis scenario set.

### Held-out variation

A compliant or violating scenario not used to select the proof surface, reserved to evaluate generalization.

### Trust assumption

A condition the verifier depends upon but does not independently establish, such as correct canonicalization or honest telemetry export.

---

## 31. Source and provenance note

This brief consolidates the prior concept research, the subsequent red-team critique, the decision to use the TEKMERION name, and the official OpenAI Build Week requirements available on 2026-07-19.

The conceptual research predates the implementation. The repository, executable system, experiments, patches, UI, tests, and submission artifacts must be created and documented during the hackathon submission period. Git history and the Codex session record will preserve that distinction.

Primary external references for compliance:

- OpenAI Build Week Official Rules, accessed 2026-07-19.
- OpenAI Build Week FAQ, accessed 2026-07-19.
- OpenAI Build Week schedule and updates, accessed 2026-07-19.

---

## 32. Approval

This document freezes **what TEKMERION is**, **who it serves**, **what the hackathon MVP will demonstrate**, and **what it will not claim**.

Implementation should not begin from an unconstrained prompt such as “build TEKMERION.” It should begin only after this brief is accompanied by:

```text
docs/PRD.md
docs/NFR.md
docs/EXPERIMENT.md
docs/THREAT_MODEL.md
docs/ARCHITECTURE.md
PLAN.md
AGENTS.md
```

Any proposed implementation change that alters the hero guarantee, proof-surface definition, deterministic-verifier principle, or MVP wedge requires an explicit human decision and a documented update to this brief.
