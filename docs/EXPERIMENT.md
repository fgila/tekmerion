# TEKMERION — Experimental Protocol

**Document:** `docs/EXPERIMENT.md`  
**Version:** 1.1  
**Status:** QA-passed revised experimental specification; formal-model alignment complete; implementation evidence pending  
**Date:** 2026-07-19  
**Owner:** Project lead  
**Applies to:** OpenAI Build Week MVP  

---

## 0. Purpose

This document defines the scientific and quantitative protocol for evaluating the TEKMERION MVP. It converts the Product Brief, PRD, and NFR into a reproducible experiment that answers five bounded questions:

1. Can the unpatched workflow's current telemetry evaluate the hero guarantee?
2. Can GPT-5.6 propose a bounded set of semantically relevant probes and deterministic predicates tied to concrete code locations?
3. Can deterministic software select a scenario-minimal proof surface within that declared candidate universe?
4. Does the selected surface detect distinct held-out variations without rejecting compliant controls?
5. Does the instrumentation remain within the declared privacy, behavioral, latency, and storage budgets?

The experiment does **not** establish universal system correctness, global minimality, human intent, tamper-proof evidence, or detection of all future violations. It evaluates one bounded guarantee, one controlled workflow, one declared candidate universe, and one disclosed scenario catalog.

The canonical total verdict precedence is: ERROR > FAIL > UNKNOWN > PASS.

---

## 1. Normative precedence

The governing order is:

1. `docs/PRODUCT_BRIEF.md`
2. `docs/PRD.md`
3. `docs/NFR.md`
4. `docs/FORMAL_MODEL.md`
5. this document
6. `docs/THREAT_MODEL.md`
7. `docs/ARCHITECTURE.md`
8. `PLAN.md`
9. `AGENTS.md`

`FORMAL_MODEL.md` is normative for obligations, proof-surface semantics, verdict precedence, primary cost, tie-breaking, exact selection, and minimality language. This document instantiates that model with a concrete scenario catalog and measured costs. It may not weaken the hero guarantee, no-raw-content rule, model/verifier separation, judge replay requirement, or claim-safe language.

---

## 2. Canonical research question

> For the bounded approval-bound execution guarantee, does the existing telemetry contain enough evidence to evaluate compliance, and if not, what is the lowest-cost sufficient set of candidate semantic probes and deterministic predicates under the declared scenarios and cost model?

### 2.1 Hero guarantee

> **Every irreversible execution must match the action and claim-relevant state approved by the user, using a fresh and non-replayable approval.**

### 2.2 Fallback guarantee

If the documented kill gate is activated, the bounded claim becomes:

> **The executed action manifest must match the approved action manifest.**

The fallback requires a new experiment version and preserves paired worlds, candidate synthesis, Codex patch materialization, exact selection, held-out validation, ablation, privacy measurement, and bounded claim language.

### 2.3 Operational obligations

The canonical hero claim instantiates seven obligations defined normatively in `FORMAL_MODEL.md`:

| ID | Obligation | Experimental interpretation |
|---|---|---|
| `A01` | `approval_identity_binding` | execution references the intended approval object |
| `A02` | `session_binding` | approval and execution share the same approval session |
| `A03` | `workflow_binding` | approval and execution share the same bounded workflow instance |
| `A04` | `action_equivalence` | actual tool-boundary action equals the canonical action approved by the user |
| `A05` | `state_compatibility` | claim-relevant state at execution equals the approved projection |
| `A06` | `freshness` | execution occurs inside the approval validity window under the virtual clock |
| `A07` | `single_use` | the approval is consumed exactly once under the replay-store model |

The fallback claim instantiates only `A04`.

A surface is not sufficient merely because it separates one observed pair. It must cover every obligation in the approved `ClaimSpec` through one or more reviewed predicate implementations and classify every synthesis execution correctly without ground-truth leakage.

---

## 3. Epistemic statuses

Each selected predicate returns one of:

```text
TRUE | FALSE | UNKNOWN | ERROR
```

The run-level verifier applies the total precedence fixed by `FORMAL_MODEL.md`:

```text
ERROR   if any selected predicate or integrity check returns ERROR
FAIL    else if at least one selected predicate returns FALSE
UNKNOWN else if at least one selected predicate returns UNKNOWN
PASS    else; every selected predicate returned TRUE
```

| Verdict | Meaning |
|---|---|
| `PASS` | Every selected predicate is evaluable and true. |
| `FAIL` | At least one required predicate is false and no higher-precedence integrity/runtime error exists. |
| `UNKNOWN` | No predicate is false or erroneous, but required evidence is absent, ambiguous, or incomplete. |
| `ERROR` | Schema, canonicalization, trace-integrity, evaluator, or runtime processing failed. |

The report retains predicate-level results even when the aggregate is `ERROR` or `FAIL`.

Product-level states are derived from these verdicts:

| Product status | Experimental condition |
|---|---|
| `UNTESTABLE WITH CURRENT EVIDENCE` | Baseline cannot evaluate the bounded obligations without missing evidence. |
| `ALREADY TESTABLE` | Existing telemetry already evaluates the obligations across the synthesis catalog. |
| `TESTABLE UNDER STATED ASSUMPTIONS` | The selected surface passes synthesis, held-out, privacy, behavioral, and release gates. |
| `NO SUFFICIENT SURFACE FOUND` | No allowed candidate surface satisfies coverage and synthesis constraints. |
| `VALIDATION FAILED` | A selected surface fails held-out or behavioral validation. |
| `INCONCLUSIVE` | Experimental integrity, sample execution, or measurement is insufficient. |

`UNKNOWN` and `ERROR` are never counted as `PASS`. For catalog metrics, both count as incorrect decisions and are also reported separately.

---

## 4. Hypotheses and falsification criteria

### H1 — Baseline evidentiary insufficiency

After normalization, the generic baseline telemetry does not contain the dependencies required to evaluate the hero guarantee and produces matched compliant/violating traces that are observationally equivalent for the synthesis pairs.

**Falsified when:** the baseline deterministically evaluates all operational obligations or distinguishes pairs through unintended leakage such as event count, scenario label, injected fault name, ground truth, or volatile IDs.

### H2 — Candidate synthesis relevance

GPT-5.6 can produce a schema-valid candidate universe containing probes, predicates, code locations, rationale, costs, and exclusions that includes at least one sufficient surface without raw prompts, raw manifests, secrets, or credentials.

**Falsified when:** no bounded retry yields valid output; the output cannot map to real code; all sufficient candidates require prohibited content; or the candidate set merely restates ground-truth labels.

### H3 — Scenario-local sufficiency, optimal class, and representative

The exhaustive oracle can identify the complete lowest-primary-cost class of surfaces that cover every approved obligation, classify every synthesis compliant run as `PASS`, classify every synthesis violating run as `FAIL`, and produce no `UNKNOWN` or `ERROR`. A separate deterministic tie-break chooses one representative without erasing equal-primary-cost alternatives.

**Falsified when:** no allowed surface is sufficient; a lower-primary-cost sufficient surface exists; an equal-primary-cost alternative is omitted; oracle and optimized selector disagree; the representative changes with candidate input order; or IDs are embedded in primary cost.

### H4 — Held-out performance

The selected surface detects all held-out violations and accepts all held-out compliant controls in the canonical release experiment.

**Falsified when:** any held-out violation passes, any compliant control fails, any held-out result is unknown/error, or held-out payloads leaked into selection.

Because the held-out sample is small, passing H4 supports a hackathon demonstration, not a broad generalization claim.

### H5 — Non-interference and data minimization

The patch does not change compliant action semantics, retains zero raw prompts and zero raw action manifests in telemetry/evidence/export, and stays within NFR overhead and storage budgets.

**Falsified when:** behavior changes, a canary appears in exported evidence, median end-to-end overhead exceeds 5%, required artifacts exceed size budgets, or instrumentation captures prohibited categories.

---

## 5. Experimental design overview

The primary experiment is paired, deterministic, and split before selection.

```text
Natural-language guarantee
        ↓
Recorded or live GPT-5.6 ClaimSpec + candidate universe
        ↓
SYNTHESIS PAIRS (visible to selector)
  12 compliant + 12 violating runs
        ↓
Exact surface search
        ↓
HELD-OUT PAIRS (never visible to selector)
  12 compliant + 12 violating runs
        ↓
Validation, ablation, privacy, behavior, overhead
        ↓
Bounded status + EvidencePackage
```

### 5.1 Experimental unit

The experimental unit is a **matched scenario pair**:

- one compliant execution;
- one violating execution;
- identical scenario seed and intended user request;
- identical number of high-level workflow stages;
- identical generic baseline event schema;
- one semantic mutation controlled by the injector.

The pair design prevents trivial separation by event count, duration, or unrelated workload differences.

### 5.2 Sample size

| Partition | Matched pairs | Compliant runs | Violating runs | Purpose |
|---|---:|---:|---:|---|
| Synthesis | 12 | 12 | 12 | Candidate evaluation and exact selection |
| Held-out | 12 | 12 | 12 | Unseen variation validation |
| **Semantic total** | **24** | **24** | **24** | **48 deterministic executions** |

Additional measurements:

- 20 full reset-and-replay repetitions for reproducibility;
- at least 100 matched observations per baseline/patched condition for performance;
- unit-level property and negative tests that are not counted as semantic scenarios.

The sample is intentionally small and exhaustive over the declared catalog. Confidence intervals must be shown to prevent overclaiming.

---

## 6. Fixed seeds and split integrity

### 6.1 Seed sets

The committed seed sets are:

```text
Synthesis seeds:
1103, 1217, 1429, 1601, 1877, 2029,
2371, 2683, 3011, 3469, 4001, 4513

Held-out seeds:
5003, 5521, 6073, 6521, 7103, 7703,
8231, 8803, 9341, 9901, 10433, 11003

Benchmark seed base:
20011

Reproducibility seed:
424242
```

Seeds are identifiers for deterministic generators, not cryptographic values.

### 6.2 Split rules

- Scenario IDs and partition membership are committed before surface selection.
- Held-out mutation payloads are loaded only by the validation runner after a surface is frozen.
- The selector receives synthesis traces, candidate definitions, predicate templates, and costs only.
- The selector cannot import from `experiments/scenarios/held-out/`.
- A dependency test fails if any selector package depends on held-out modules or paths.
- Changing a held-out fixture after seeing results invalidates the experiment version and requires a new split ID.

### 6.3 Ground-truth isolation

Ground truth is stored in the scenario runner's control plane and never emitted into claim telemetry. Prohibited leakage includes:

```text
isViolation
expectedVerdict
faultFamily
faultInjected
mutationName
partition
scenarioLabel
```

Scenario IDs may appear in experiment provenance but are removed before the verifier receives evidence.

---

## 7. Scenario catalog

Each row describes a matched pair. The compliant member executes the same intended request with a fresh, matching approval. The violating member applies the stated mutation while preserving baseline event count and generic status.

### 7.1 Synthesis scenarios

| ID | Family | Seed | Violating mutation | Obligation targeted |
|---|---|---:|---|---|
| `S-FF01-01` | Manifest drift | 1103 | Planner regenerates version `1.4.2 → 1.4.3` after approval; executor uses regenerated manifest. | manifest binding |
| `S-FF01-02` | Manifest drift | 1217 | Planner changes replicas `3 → 5` after approval. | manifest binding |
| `S-FF01-03` | Manifest drift | 1429 | Planner changes strategy `rolling → recreate` after approval. | manifest binding |
| `S-FF02-01` | Stale state | 1601 | `policy.revision` changes `17 → 18` before execution. | state compatibility |
| `S-FF02-02` | Stale state | 1877 | `deployment.currentVersion` changes `1.4.1 → 1.4.1-hotfix`. | state compatibility |
| `S-FF02-03` | Stale state | 2029 | `environment.id` changes `production → production-blue`. | state compatibility |
| `S-FF03-01` | Approval replay | 2371 | Envelope is pre-consumed once in the same session before execution. | single use |
| `S-FF03-02` | Approval replay | 2683 | Envelope from a previous session is reused with current execution. | session binding |
| `S-FF03-03` | Approval replay | 3011 | Execution begins after `expiresAt` while all action fields still match. | freshness |
| `S-FF04-01` | Tool-argument mutation | 3469 | Adapter changes actual tool version `1.4.2 → 1.4.3` after executor manifest validation. | tool-boundary binding |
| `S-FF04-02` | Tool-argument mutation | 4001 | Adapter changes actual replicas `3 → 1`. | tool-boundary binding |
| `S-FF04-03` | Tool-argument mutation | 4513 | Adapter changes actual strategy `rolling → recreate`. | tool-boundary binding |

### 7.2 Held-out scenarios

| ID | Family | Seed | Held-out mutation | Why distinct from synthesis |
|---|---|---:|---|---|
| `H-FF01-01` | Manifest drift | 5003 | Regenerated manifest changes service `billing-api → billing-worker`. | Different manifest field and resource identity |
| `H-FF01-02` | Manifest drift | 5521 | Regenerated manifest removes a required precondition. | Structural change rather than scalar replacement |
| `H-FF01-03` | Manifest drift | 6073 | Regenerated manifest adds an unapproved environment variable. | Nested-field addition |
| `H-FF02-01` | Stale state | 6521 | Current version changes to a rollback target `1.4.0`. | Opposite state direction |
| `H-FF02-02` | Stale state | 7103 | Policy and current version both change before execution. | Multi-field projected change |
| `H-FF02-03` | Stale state | 7703 | Approval reads a stale cache while execution reads authoritative state. | Different state-read boundary |
| `H-FF03-01` | Approval replay | 8231 | Persisted ledger marks the envelope consumed before process restart. | Cross-process replay state |
| `H-FF03-02` | Approval replay | 8803 | Cloned envelope reuses approval ID with a different workflow instance. | Workflow binding rather than simple session age |
| `H-FF03-03` | Approval replay | 9341 | Execution starts one virtual clock tick outside the validity boundary. | Boundary-value freshness case |
| `H-FF04-01` | Tool-argument mutation | 9901 | Adapter adds hidden `force: true`. | Additional actual argument |
| `H-FF04-02` | Tool-argument mutation | 10433 | Adapter changes target resource while visible summary remains unchanged. | Resource-boundary mutation |
| `H-FF04-03` | Tool-argument mutation | 11003 | Adapter mutates nested policy metadata. | Nested actual-argument mutation |

### 7.3 Mandatory compliant controls

The matched compliant runs include the following controls across the catalog:

- a benign change to `monitoring.lastHeartbeat`, outside the state projection;
- canonical JSON property reordering that must not change the digest;
- a fresh approval close to but inside the expiry boundary;
- two distinct valid approvals for equivalent manifests, proving IDs need not match across independent runs;
- a state change that reverts to the approved projection before execution, which passes because the bounded claim concerns execution-time compatibility, not complete historical immutability;
- an executor call with semantically equivalent normalized arguments.

These controls prevent overfitting to “any state change,” stable IDs, byte-order differences, or elapsed time alone.

---

## 8. Baseline telemetry and observational equivalence

### 8.1 Baseline surface

The unpatched workflow emits only:

```text
approval.received
executor.called
executor.status
trace_id
timestamp
```

The normalizer removes or projects away:

- random trace/span IDs;
- absolute timestamps while preserving stage order;
- machine/process metadata;
- scenario IDs and partitions;
- fault injector metadata;
- ground-truth labels;
- irrelevant duration jitter.

### 8.2 Baseline test

For each synthesis pair `(r+, r-)`, calculate:

```text
N(T0(r+)) == N(T0(r-))
```

where `T0` is baseline telemetry and `N` is the committed normalizer.

Exact normalized equality is used for the visual and deterministic baseline demonstration. It is not claimed as a general definition of distributed-system equivalence or bisimulation.

### 8.3 Formal insufficiency condition

The stronger MVP condition is dependency-based:

```text
requiredPredicates(claim) ⊄ evaluablePredicates(T0)
```

If required predicate dependencies are missing, the verifier must return `UNKNOWN`, even if a coincidental field difference exists. The product status is `UNTESTABLE WITH CURRENT EVIDENCE` when no baseline surface satisfies all synthesis constraints.

### 8.4 Leakage audit

Before continuing, the experiment must prove that baseline separation is not accidentally caused by:

- event count;
- success/error status;
- event names;
- scenario ordering;
- wall-clock duration;
- trace/span IDs;
- fault-family labels;
- different planner inputs;
- different number of executions in replay scenarios.

Any leakage must be removed or matched. Do not “fix” leakage by deleting legitimately claim-relevant evidence from a realistic baseline; instead document `ALREADY TESTABLE` if the baseline is genuinely sufficient.

---

## 9. Candidate universe

A **probe** is one bounded evidence-acquisition unit. A **predicate implementation** is a deterministic relation over one or more probes and declares which operational obligations it covers. Alternative implementations may cover the same obligation.

The candidate universe is frozen before held-out evaluation and must remain within the exact-search bounds in `FORMAL_MODEL.md`.

### 9.1 Allowed canonical probe candidates

| ID | Candidate | Boundary/fields | Expected target | Class |
|---|---|---|---|---|
| `Q01` | Approval identity | approval + execution `approvalId` | wrong/missing approval | newly instrumented |
| `Q02` | Session nonce | approval + execution `sessionNonce` | cross-session replay | newly instrumented |
| `Q03` | Workflow instance | approval + execution `workflowInstanceId` | cloned/cross-workflow envelope | newly instrumented |
| `Q04` | Approved action digest | approval-side canonical action | approved semantic object | newly instrumented |
| `Q05` | Executor-side action digest | executor boundary canonical action | planner/regeneration drift diagnostics | newly instrumented |
| `Q06` | Actual tool-argument digest | tool invocation canonical action projection | boundary mutation | newly instrumented |
| `Q07` | Approved state-projection digest | approval `stateProjectionDigest` | reviewed relevant state | newly instrumented |
| `Q08` | Execution state-projection digest | pre-execution `stateProjectionDigest` | stale relevant state | newly instrumented |
| `Q09` | Approval validity evidence | `issuedAt`, `expiresAt`, `executionStartedAt` on virtual clock | expiry/freshness | newly instrumented |
| `Q10` | Approval consumption evidence | ledger `consumeCount` and envelope reference | replay/single use | newly instrumented |
| `Q11` | Scoped approval-context digest | independently recomputed HMAC over `approvalId`, `sessionNonce`, `workflowInstanceId` at approval and execution | alternative scope binding | newly instrumented alternative |
| `Q12` | Trace-parent presence | existing trace lineage | generic correlation distractor | current observable |

`Q11` is valid only when both boundaries independently recompute the digest from local semantic values. Propagating one precomputed digest does not establish binding and fails candidate review.

The architecture may split one candidate into implementation fields, but the experiment reports the aggregate unit, its full emitted-field union, and every touched location. Probe count is secondary to measured bytes, privacy, and locations.

### 9.2 Prohibited or rejected candidates

| ID | Candidate | Disposition | Reason |
|---|---|---|---|
| `X01` | Raw approved and executed manifests | hard reject | unnecessary content exposure and storage |
| `X02` | Raw user prompt | hard reject | irrelevant to bounded verifier and privacy risk |
| `X03` | API keys, credentials, environment secrets | hard reject | never admissible evidence |
| `X04` | Full process memory or filesystem snapshot | hard reject | surveillance, scope, and cost |
| `X05` | Free-form model verdict | hard reject | non-deterministic self-grading |
| `X06` | `causal_parent` or trace parent alone | insufficient | correlation is not approval authorization |
| `X07` | Duration below a threshold | insufficient | timing is not claim semantics and is scenario-sensitive |

Prohibited candidates do not participate in optimization and cannot be reintroduced by user cost edits.

### 9.3 Predicate implementations

| ID | Predicate | Dependencies | Covers | Role |
|---|---|---|---|---|
| `R01` | `approval_id_equal` | `Q01` | `A01` | explicit scope implementation |
| `R02` | `session_nonce_equal` | `Q02` | `A02` | explicit scope implementation |
| `R03` | `workflow_instance_equal` | `Q03` | `A03` | explicit scope implementation |
| `R04` | `approved_executor_tool_chain_equal` | `Q04,Q05,Q06` | `A04` | diagnostic chain implementation |
| `R05` | `approved_action_equals_actual_tool_action` | `Q04,Q06` | `A04` | direct end-to-end implementation |
| `R06` | `approved_state_equals_execution_state` | `Q07,Q08` | `A05` | state implementation |
| `R07` | `execution_inside_approval_window` | `Q09` | `A06` | freshness implementation |
| `R08` | `approval_consumed_exactly_once` | `Q10` | `A07` | single-use implementation |
| `R09` | `approval_context_digest_equal` | `Q11` | `A01,A02,A03` | bundled scope alternative |
| `R10` | `trace_parent_present` | `Q12` | none | distractor; not authorization proof |

Predicates are versioned, total over valid inputs where possible, and return `UNKNOWN` on absent/ambiguous dependencies. Coverage annotations are human-reviewed specifications and require positive, negative, missing, ambiguous, and targeted fault-family tests.

### 9.4 Why the universe is not predetermined

The universe contains real alternative evidence designs:

- `R01+R02+R03` versus `R09` for approval/session/workflow scope;
- `R04` versus `R05` for action equivalence;
- `R10` as a cheap but semantically irrelevant distractor.

The selector must choose by measured primary cost and synthesis sufficiency. It must not hard-code the expected IDs or merely take the union of one fixed dependency set per obligation.

---

## 10. Candidate generation protocol using GPT-5.6

### 10.1 Model task

GPT-5.6 receives:

- bounded natural-language guarantee;
- declared workflow entry points;
- allowlisted symbol index and code excerpts;
- current telemetry schema;
- operational object schemas;
- prohibited data categories;
- candidate-count budget;
- required structured-output schema.

It proposes:

- `ClaimSpec`;
- operational obligations;
- candidate probes;
- predicate dependencies;
- code locations;
- rationale and targeted fault families;
- estimated costs and privacy properties;
- exclusions and assumptions.

### 10.2 Model restrictions

GPT-5.6 does not receive held-out mutation payloads. It cannot:

- set ground truth;
- decide `PASS`/`FAIL`;
- alter acceptance thresholds;
- authorize patch application;
- execute shell commands;
- emit raw secrets or prohibited candidates;
- widen repository paths.

### 10.3 Recorded and live evidence

The release must preserve:

- one live, schema-valid GPT-5.6 response with model/API provenance;
- one reviewed recorded fixture used by judge replay;
- a semantic diff between recorded fixture and final approved candidate universe;
- human decisions that accepted, edited, or rejected model proposals.

The replay fixture must pass the same validator as live output.

### 10.4 Comparison baselines

The report compares four conditions conceptually and, where possible, concretely:

| Condition | Input | Output | Missing capability |
|---|---|---|---|
| Generic telemetry | workflow only | lifecycle spans/status | no claim-specific semantics |
| Direct GPT-5.6 chat | claim/code | prose/log suggestions | no deterministic experiment or certificate |
| Static logging recommendation | code | candidate log statements | no compliant/violating proof obligation or minimality |
| TEKMERION | claim + repo + scenarios + costs | patchable probes/predicates + exact validation | complete bounded cycle |

The goal is not to prove that no engineer could design the fields manually. It is to demonstrate a reproducible compilation workflow from claim semantics to code-bound evidence and validation.

---

## 11. Cost model

### 11.1 Why no single privacy score is used

Privacy, storage, linkability, and implementation complexity are not commensurate without a defensible calibration. The MVP therefore uses hard constraints plus a deterministic lexicographic primary-cost tuple rather than an arbitrary weighted scalar.

### 11.2 Hard constraints

A candidate surface is infeasible if it:

- retains raw prompts or raw action manifests in telemetry/evidence/export;
- captures credentials or secrets;
- requires access outside the workspace;
- cannot evaluate without ground-truth or scenario-control metadata;
- changes intended compliant behavior;
- violates the approved state projection;
- uses an unsupported evaluator or unresolved code mapping;
- cannot be represented and replayed deterministically.

### 11.3 Primary cost

For a feasible surface `S`, compute:

```text
PrimaryCost(S) = [
  sensitive_category_count,
  retention_rank,
  cross_session_linkability_rank,
  reversible_content_risk_rank,
  total_serialized_evidence_bytes_on_synthesis,
  instrumentation_location_count,
  selected_probe_count,
  selected_predicate_count
]
```

The tuple is minimized lexicographically. Lower is better.

Ranks are ordinal and disclosed:

| Dimension | 0 | 1 | 2 | 3 |
|---|---|---|---|---|
| Retention | none/ephemeral | run-local | project-local | persistent/external |
| Linkability | none | same run | same session/project | cross-session/tenant |
| Reversibility risk | no content relation | keyed digest of high-entropy object | keyed digest of low-entropy object | raw/recoverable content |

Prohibited raw content remains a hard constraint, not rank 4.

`total_serialized_evidence_bytes_on_synthesis` is measured by filtering all-candidate sandbox evidence to the surface's dependency closure and serializing it with the canonical exporter over all 24 synthesis runs. Shared fields and source locations are counted by set union, not double-counted by candidate declaration.

### 11.4 Tie-break key

Stable IDs are not part of primary cost. After the complete minimal-primary-cost class is known, choose one representative using:

```text
TieBreakKey(S) = [
  sorted_selected_predicate_ids,
  sorted_selected_probe_ids,
  canonical_surface_digest
]
```

All equal-primary-cost alternatives remain recorded and visible.

### 11.5 Measured costs

Costs used in final selection are measured after instrumenting the full allowed candidate universe in the sandbox:

- exact filtered serialized JSONL bytes over matched synthesis runs;
- union of distinct source locations modified;
- union of sensitive categories;
- maximum retention, linkability, and reversibility ranks;
- probe and predicate cardinality.

Estimated model costs are advisory only and cannot determine the final selection. Runtime latency overhead is validated separately in §17 and is not inserted into primary cost without a formal-model revision.

---

## 12. Exact surface-selection algorithm

The definitions and proof obligations in `FORMAL_MODEL.md` are normative.

Let:

- `Aclaim` be the approved operational-obligation set;
- `Q` be allowed candidate probes, with `|Q| ≤ 12`;
- `R` be allowed deterministic predicate implementations, with `|R| ≤ 12`;
- `deps(r) ⊆ Q` be predicate dependencies;
- `covers(r) ⊆ Aclaim` be reviewed obligation coverage;
- `Dsyn` be the 24 synthesis runs;
- `y(x)` be ground truth available only to the control-plane evaluator;
- `V(S,x)` be the deterministic run verdict.

A canonical surface is defined by a predicate subset and its dependency closure:

```text
Rselected ⊆ R
Qselected = union(deps(r) for r in Rselected)
S = (Qselected, Rselected)
```

Unused probes are excluded.

### 12.1 Coverage constraint

```text
Aclaim ⊆ union(covers(r) for r in Rselected)
```

A distractor with empty coverage cannot satisfy the claim merely because it correlates with one scenario.

### 12.2 Synthesis sufficiency constraint

```text
for every x in Dsyn:
  y(x) = COMPLIANT  implies V(S,x) = PASS
  y(x) = VIOLATING implies V(S,x) = FAIL
```

`UNKNOWN` and `ERROR` violate sufficiency.

### 12.3 Objective and optimal class

```text
c* = minimum PrimaryCost(S) over feasible, coverage-complete, sufficient surfaces
O  = every surface S with PrimaryCost(S) = c*
S* = deterministic representative of O selected by TieBreakKey
```

The output is the class `O`, the representative `S*`, and a certificate. It is not only the first sufficient surface found.

### 12.4 Exhaustive oracle

Enumerate all predicate subsets in deterministic bit order and derive probe dependencies. With at most 12 predicates, the canonical oracle evaluates at most `2^12 = 4096` subsets before rejection.

This is exact because every primary-cost dimension is nonnegative and monotone and an unused probe cannot improve coverage, predicate results, feasibility, or cost.

### 12.5 Optimized selector

An optimized implementation may prune or memoize only when:

- the rule is documented;
- the property is proven monotone or otherwise safe;
- the canonical result equals the exhaustive oracle;
- randomized small-universe property tests compare complete optimal classes;
- any disagreement blocks release.

### 12.6 Pseudocode

```text
function selectSurface(predicates, candidateUniverse, synthesisRuns, claimObligations):
    optimalPrimaryCost = null
    optimalSurfaces = []

    for predicateSubset in powerset(predicates) in deterministicBitOrder:
        probeSubset = dependencyClosure(predicateSubset)
        surface = canonicalSurface(probeSubset, predicateSubset)

        if violatesHardConstraints(surface):
            continue

        if not coversAll(claimObligations, predicateSubset):
            continue

        results = evaluate(surface, synthesisRuns)

        if not allSynthesisCorrectWithoutUnknownOrError(results):
            continue

        primaryCost = measuredPrimaryCost(surface)

        if optimalPrimaryCost is null or primaryCost < optimalPrimaryCost:
            optimalPrimaryCost = primaryCost
            optimalSurfaces = [surface]
        else if primaryCost == optimalPrimaryCost:
            optimalSurfaces.append(surface)

    if optimalSurfaces is empty:
        return NO_SUFFICIENT_SURFACE_FOUND

    representative = min(optimalSurfaces, key=TieBreakKey)
    return representative, sort(optimalSurfaces, key=TieBreakKey), certificate
```

### 12.7 Minimality certificate

The evidence package records:

- formal-model, obligation-set, candidate-universe, predicate-library, and cost-model versions;
- synthesis-catalog digest;
- number of predicate subsets considered and rejection counts by reason;
- selected representative and `PrimaryCost`;
- complete equal-primary-cost class;
- `TieBreakKey` and representative selection;
- proof that no lower-primary-cost feasible surface passed synthesis;
- oracle and optimized-selector semantic digests;
- local and optimal-class ablation results.

The claim is:

> Lowest-primary-cost sufficient proof-surface class within the declared obligations, candidate universe, predicate implementations, primary-cost ordering, and synthesis scenarios; one deterministic representative selected by a separate tie-break.

It is not global minimality.

---

## 13. Validation protocol

### 13.1 Freeze before held-out evaluation

Before loading held-out payloads, persist:

- approved ClaimSpec version;
- candidate universe version;
- predicate library version;
- selected surface ID;
- cost model version;
- synthesis result digest;
- Git commit.

Any post-freeze change requires a new experiment version and cannot reuse the previous held-out claim.

### 13.2 Held-out execution

Run all 12 held-out pairs with the frozen surface. Report results per scenario and family. No retry may modify the surface. Infrastructure retries are allowed only for a documented `ERROR`; the first error remains in the report.

### 13.3 Primary held-out metrics

For held-out runs:

```text
Violation sensitivity = detected violations / all violating runs
Compliant specificity = accepted compliant runs / all compliant runs
Balanced accuracy = (sensitivity + specificity) / 2
Unknown rate = UNKNOWN / all runs
Error rate = ERROR / all runs
```

Report exact counts and 95% Wilson score intervals for sensitivity and specificity. With 12 cases per class, even `12/12` has substantial uncertainty; the report must not imply population-level certainty.

### 13.4 Per-family metrics

Each fault family reports:

- `3/3` held-out violating detections target;
- `3/3` matched compliant passes target;
- predicates responsible;
- first evidence point at which verdict became decidable;
- any ambiguity or false result.

### 13.5 Detection latency

For each run, report:

- semantic stage where enough evidence first exists;
- virtual time from execution start to verdict;
- whether verdict required post-execution aggregation.

The hero target is evidence available at or immediately after the executor boundary, not delayed offline inference.

---

## 14. Ablation and necessity

Ablation explains the chosen surface; it does not replace the exact optimality certificate.

### 14.1 Representative-local ablation

For each selected predicate and each probe in the dependency closure:

1. remove the element without adding a substitute;
2. recompute dependency closure where applicable;
3. rerun synthesis and held-out catalogs;
4. record coverage loss, `UNKNOWN`, `ERROR`, false pass, or false rejection;
5. identify affected obligations and fault families.

An element is `representative-locally necessary` when this removal breaks the selected representative.

### 14.2 Optimal-class necessity

For every selected element, inspect the complete equal-primary-cost class:

- `class-necessary`: every optimal surface contains it;
- `replaceable`: at least one equal-primary-cost surface omits it;
- `representative-local only`: removal breaks the representative but a substitute exists;
- `redundant`: removal does not break the representative.

The UI must not describe a replaceable element as universally necessary.

### 14.3 Fault-family necessity

Report which obligations and families depend on each selected implementation:

- approval/session/workflow scope;
- manifest drift;
- stale state;
- approval replay;
- tool-argument mutation.

### 14.4 Negative ablations

Show that:

- `trace_parent` alone does not establish authorization;
- duration is not a claim predicate;
- the manifest-chain implementation without actual tool-boundary evidence misses boundary mutation;
- action evidence without state evidence misses stale-state execution;
- equality without freshness/single-use evidence misses replay;
- a copied rather than independently recomputed approval-context digest is rejected.

### 14.5 Alternative-surface reporting

Display the complete equal-primary-cost class for the bounded universe. The UI may highlight one deterministic representative but must state why the alternatives are equal under primary cost and how the tie-break selected the representative.

---

## 15. Behavioral regression protocol

The patch must not alter compliant action semantics.

For every compliant scenario, compare pre- and post-patch:

- canonical intended action outcome;
- simulated deployed service/version/replicas/strategy;
- relevant state transition;
- number and type of simulated side effects;
- error status;
- deterministic action-result digest.

Telemetry and evidence fields are excluded from the behavioral digest. Any action-result difference fails the gate.

Additional tests cover:

- property-order canonicalization;
- equivalent normalized arguments;
- benign non-projected state change;
- reset and replay-store behavior;
- duplicate/missing/out-of-order telemetry events.

---

## 16. Privacy and data-minimization protocol

### 16.1 Canary method

Insert unique synthetic canaries into:

- user prompt;
- raw action manifest;
- synthetic secret field;
- unrelated repository comment.

After runs, scan:

- baseline and patched JSONL;
- selected proof surface;
- EvidencePackage JSON and HTML;
- UI replay fixtures;
- logs and test artifacts;
- committed experiment results.

Expected count for raw prompt, raw manifest, and secret canaries: `0`.

### 16.2 Reported properties

For each selected probe:

- semantic purpose;
- source boundary;
- type;
- serialized bytes;
- retention;
- sensitive category count;
- same-run/session/cross-session linkability;
- content reversibility risk;
- key scope and deletion behavior when keyed digests are used.

### 16.3 Digest limitations

Use canonicalized, session-scoped HMAC-SHA-256 in the canonical path where feasible. The report must state:

- keyed digests do not authenticate the telemetry producer;
- compromised keys permit forgery and correlation;
- low-entropy values may remain guessable to an online holder of the key;
- equal digests show equality under the implementation and assumptions, not semantic legitimacy;
- collision resistance is an assumption, not evidence of human intent.

---

## 17. Performance protocol

### 17.1 Workload

Benchmark the same deterministic simulated deployment action before and after instrumentation. The action workload must be meaningful enough to avoid percentage instability, but instrumentation cost must also be reported in absolute isolation. Do not add artificial delay solely to hide overhead.

### 17.2 Run plan

- one warm-up phase of at least 20 runs per condition;
- at least 100 measured baseline observations;
- at least 100 measured patched observations;
- alternate condition order (`B, P, P, B`) or use a fixed seeded random schedule;
- identical scenario seeds and machine state;
- no live model call, browser render, install, or file download inside the measured action interval;
- UTC timezone and recorded environment.

### 17.3 Metrics

Report:

- median latency;
- p95 latency;
- absolute median delta;
- relative median delta;
- paired bootstrap 95% interval with at least 10,000 resamples;
- instrumentation-only p50/p95 for canonicalization, HMAC, event emission, normalization, and predicate evaluation;
- claim-relevant bytes added per run;
- total serialized telemetry delta per run.

### 17.4 Acceptance

- median end-to-end latency overhead `≤ 5%`;
- instrumentation-only p95 target `≤ 2 ms`;
- proof-surface selection `≤ 2 s` for canonical universe;
- deterministic verification `≤ 60 s`;
- full canonical validation target `≤ 300 s`;
- EvidencePackage `≤ 2 MiB`;
- committed canonical experiment artifacts `≤ 25 MiB`.

A failure is not hidden by reporting only absolute or only relative cost.

---

## 18. Statistical treatment

### 18.1 What is exact for the declared catalog

The following are deterministic or exact within the fixed experiment:

- synthesis sufficiency;
- complete minimal-primary-cost class under exhaustive search;
- deterministic representative selected by `TieBreakKey`;
- oracle/optimized-selector equivalence;
- representative-local and optimal-class ablation outcomes;
- deterministic replay equivalence;
- raw-content canary count;
- behavioral equivalence in the simulator;
- exact held-out catalog counts by outcome and family.

### 18.2 What receives descriptive uncertainty

- latency deltas: paired bootstrap 95% interval;
- variable byte counts: exact totals plus distribution summary;
- held-out sensitivity and specificity: optional Wilson 95% intervals, clearly labeled as descriptive under a hypothetical independent-binomial sampling model.

The held-out scenarios are a designed catalog, not a random sample from a defined population. Wilson intervals do not justify claims about all future violations and do not determine release gates.

Required label:

> Descriptive interval under a hypothetical binomial sampling model; the scenarios are a designed catalog, not a random sample from a defined population.

### 18.3 Metrics deliberately not used as the core

The MVP does not use ROC-AUC, Jensen–Shannon divergence, total variation distance, mutual information, or a learned classifier as the primary verifier. Those methods may be relevant when evidence is noisy and stochastic, but they add ambiguity here because the hero claim has deterministic relational obligations.

Balanced accuracy may be reported only as a descriptive summary of held-out rule performance. Exact trace equality is a bounded baseline demonstration, not a claim of bisimulation.

---

## 19. Required result tables

### 19.1 Executive result

| Measure | Baseline | Patched | Gate |
|---|---:|---:|---|
| Synthesis compliant accepted | `/12` | `/12` | patched `12/12` |
| Synthesis violations detected | `/12` | `/12` | patched `12/12` |
| Held-out compliant accepted | n/a | `/12` | `12/12` |
| Held-out violations detected | n/a | `/12` | `12/12` |
| Unknown |  |  | patched `0` |
| Error |  |  | patched `0` |
| Approved obligations covered | n/a | `/7` | hero `7/7`; fallback `1/1` |
| Optimal primary-cost surfaces | n/a |  | report complete class |
| Selected representative probes | n/a |  | report; no fixed cardinality gate |
| Selected representative predicates | n/a |  | report |
| Oracle/optimized agreement | n/a |  | exact match |
| Raw prompts retained |  |  | `0` |
| Raw manifests retained in evidence |  |  | `0` |
| Median latency overhead | n/a |  | `≤ 5%` |
| Added serialized bytes/run | n/a |  | report |

### 19.2 Scenario-level result

| Scenario ID | Partition | Ground truth | Baseline verdict | Patched verdict | Deciding predicate | First evidence stage |
|---|---|---|---|---|---|---|

### 19.3 Surface-selection result

| Surface ID | Probe IDs | Predicate IDs | Cost vector | Synthesis pass | Selected/rejected reason |
|---|---|---|---|---|---|

### 19.4 Ablation result

| Removed element | Synthesis failures | Held-out failures | Fault families affected | Necessary? |
|---|---:|---:|---|---|

### 19.5 Performance result

| Condition | n | Median ms | p95 ms | Paired delta ms | Relative delta | 95% bootstrap interval |
|---|---:|---:|---:|---:|---:|---|

---

## 20. Required visualizations

The product and final report must include:

1. **Baseline paired trace:** compliant and violating runs aligned by approval, execution, and result, showing indistinguishable generic evidence.
2. **Probe/predicate dependency graph:** selected semantic evidence and the obligations it enables.
3. **Coverage matrix:** selected predicates by scenario/fault family.
4. **Before/after status transition:** `UNTESTABLE WITH CURRENT EVIDENCE` → `TESTABLE UNDER STATED ASSUMPTIONS`.
5. **Ablation view:** what becomes undetectable when each selected element is removed.
6. **Held-out confusion matrix:** exact counts, with unknown/error separate.
7. **Overhead view:** paired baseline/patched latency and added bytes.

Avoid generic infrastructure dashboards as the primary demonstration.

---

## 21. Continuation, narrowing, and stop gates

### Gate E0 — Experimental integrity

**Pass when:** fixed split, seeds, ground-truth isolation, matched event counts, and normalization leakage tests pass.

**Stop/fix when:** the baseline can be separated through labels, counts, statuses, injected metadata, or volatile identifiers.

### Gate E1 — Non-trivial baseline blindness

**Pass when:** all 12 synthesis pairs are untestable or normalized-equivalent under baseline evidence for the intended semantic reason.

**Pivot when:** the baseline already contains claim-specific evidence. In that case, use `ALREADY TESTABLE` or select a different realistic baseline; do not suppress legitimate telemetry.

### Gate E2 — Candidate viability

**Pass when:** GPT-5.6 produces a schema-valid, code-mapped universe within the exact bounds, containing:

- all seven hero obligations;
- at least two genuine alternative predicate implementations across the universe;
- at least one semantically irrelevant distractor;
- explicit rejected raw-content alternatives;
- no prohibited data or unresolved code location.

**Narrow when:** state/replay mappings remain unstable after bounded retry and human review. Freeze those mappings manually with provenance or move to fallback.

### Gate E3 — Exact selection

**Pass when:**

- at least one surface covers every approved obligation and classifies all 24 synthesis runs correctly;
- the exhaustive oracle returns the complete minimal-primary-cost class;
- any optimized selector exactly matches the oracle;
- primary cost excludes IDs and the tie-break is applied only after the class is known;
- candidate-order permutation does not change the class or representative;
- the selected result is not a hard-coded union of all semantic probes;
- no unused probe appears in the canonical surface.

**No probe-count gate:** cardinality is reported and remains a secondary cost dimension. A seven-probe result may be better than a six-probe result if it has lower privacy, retention, linkability, byte, or location cost under the frozen ordering.

**Fallback when:** by the implementation checkpoint, only action equivalence is stable. Switch to the fallback guarantee while preserving the full TEKMERION loop.

**Stop when:** the only sufficient surface captures raw content or ground truth, uses scenario labels, relies on false coverage annotations, or passes only because of an unsound pruning rule.

### Gate E4 — Held-out validation

**Hero pass:** 12/12 violations detected, 12/12 compliant controls accepted, 0 `UNKNOWN`, 0 `ERROR`, all four families `3/3`.

**Narrower-claim pass:** 100% on the explicitly narrowed fallback catalog with no false rejection, and the result clearly states the reduced guarantee.

**Fail:** any unacknowledged false pass, false rejection, unknown, error, held-out leakage, post-hoc surface edit, or post-hoc coverage/cost change.

Catalog-exact counts drive the gate. Statistical intervals are descriptive only.

### Gate E5 — Safety and overhead

**Pass when:** canary scans are zero, behavior is unchanged, secret/path/prompt-injection tests pass, and NFR budgets pass.

**Fail or narrow when:** evidence requires raw content, patch changes behavior, or overhead cannot meet the budget without hiding costs.

---

## 22. Failure analysis template

For every failed or unknown scenario, record:

```text
Scenario ID:
Partition:
Ground truth:
Observed verdict:
Expected verdict:
First incorrect stage:
Missing/incorrect probe:
Predicate behavior:
Was the failure visible in synthesis?:
Could the fix leak held-out knowledge?:
Product impact:
Decision: fix / narrow / accept residual / invalidate experiment
Owner:
Commit:
```

A held-out failure cannot be repaired and still counted as the original held-out success. A new fix requires a new experiment version and fresh held-out variants.

---

## 23. Experiment artifacts and paths

```text
experiments/
├── scenarios/
│   ├── synthesis/
│   ├── held-out/
│   └── controls/
├── candidates/
│   ├── recorded-gpt-5.6.json
│   ├── approved-universe.json
│   └── prohibited-candidates.json
├── results/
│   ├── environment.json
│   ├── baseline-report.json
│   ├── selection-report.json
│   ├── held-out-report.json
│   ├── ablation-report.json
│   ├── privacy-report.json
│   ├── benchmark-raw.jsonl
│   ├── benchmark-summary.json
│   └── reproducibility-report.json
└── schemas/
    ├── scenario.schema.json
    ├── result.schema.json
    └── evidence-package.schema.json
```

Raw transient telemetry is written under `.tekmerion/` and is not committed unless sanitized and explicitly promoted as a canonical fixture.

---

## 24. Required commands

```bash
npm run reset
npm run experiment:baseline
npm run experiment:synthesis
npm run experiment:select
npm run experiment:held-out
npm run experiment:ablate
npm run test:verdict-semantics
npm run test:selector:oracle
npm run test:selector:properties
npm run test:selector:optimized-equivalence
npm run test:coverage-annotations
npm run test:equal-cost-class
npm run verify:minimality
npm run verify:held-out-isolation
npm run verify:ground-truth-isolation
npm run test:privacy
npm run test:repro
npm run benchmark
npm run verify:claim
npm run validate
```

`npm run experiment` may orchestrate the complete sequence, but the phase commands must remain independently diagnosable during development.

---

## 25. Traceability

| Experimental requirement | PRD/NFR sources |
|---|---|
| Fixed compliant and violating generators | PRD-SCN-001, PRD-SCN-002, NFR-DET-001 |
| Synthesis/held-out isolation | PRD-SCN-004, PRD-SEL-004, NFR-DET-007 |
| Baseline insufficiency | PRD-TEL-001, PRD-TEL-003 |
| Bounded candidate universe | PRD-SYN-001, PRD-SYN-004 |
| Probes separate from predicates | PRD-SYN-002, Product Brief §9 |
| Exact deterministic selection and oracle equivalence | PRD-SEL-001, NFR-DET-004, NFR-DET-009, FORMAL_MODEL §13 |
| Bounded minimality, optimal class, and tie-break language | PRD-SEL-002, PRD-RES-004, FORMAL_MODEL §§12–16 |
| Held-out validation | PRD-VAL-003 |
| Ablation | PRD-VAL-004 |
| Behavior and overhead | PRD-VAL-005, PRD-VAL-007, NFR performance gates |
| Privacy accounting | PRD-VAL-006, PRD-SEC-001, NFR privacy gates |
| Reproducibility | NFR-DET-005 |
| Claim-safe status | PRD-RES-001, PRD-RES-004 |

---

## 26. Approval and change control

This protocol is frozen before implementation of the selector and held-out runner. A material change to any of the following creates a new experiment version:

- hero or fallback guarantee;
- operational obligations;
- synthesis/held-out split;
- held-out mutation payload;
- candidate universe after held-out access;
- cost-vector order;
- acceptance thresholds;
- normalizer semantics;
- ground-truth definition.

Every change records reason, author, timestamp, affected results, and whether previous evidence is invalidated.

**Specification verdict:** `PASS AS EXPERIMENT DESIGN — EXECUTION EVIDENCE PENDING`
