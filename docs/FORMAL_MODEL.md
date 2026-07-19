# TEKMERION — Formal Model of Proof-Surface Selection

> **Product:** TEKMERION  
> **Descriptor:** Proof Surface Compiler  
> **Target file:** `docs/FORMAL_MODEL.md`  
> **Version:** 1.0  
> **Date:** 2026-07-19  
> **Owner:** Fer  
> **Status:** Normative mathematical specification; QA-passed as a specification; implementation evidence pending

---

## 0. Purpose

This document fixes the mathematical and logical semantics of the TEKMERION MVP before implementation. It defines:

- what an operational obligation is;
- what counts as a probe, predicate, and proof surface;
- how a verifier aggregates predicate outcomes;
- what sufficiency means on the synthesis catalog;
- how alternative evidence implementations can satisfy the same obligation;
- how cost and deterministic tie-breaking are separated;
- what “scenario-minimal” means and does not mean;
- how exact search, pruning, minimality certificates, ablation, and held-out validation must be implemented;
- which claims the resulting experiment can and cannot support.

This document exists because the selector and verifier are the epistemic core of the product. Codex may implement and test this model, but may not redefine it implicitly in code.

---

## 1. Normative scope and precedence

The governing order is:

1. `docs/PRODUCT_BRIEF.md` for product thesis and bounded scope;
2. `docs/PRD.md` for user-visible product requirements;
3. `docs/NFR.md` for release-quality constraints;
4. this document for formal semantics of obligations, surfaces, verdicts, cost, and exact selection;
5. `docs/EXPERIMENT.md` for scenario construction, measurement, and evaluation protocol;
6. `docs/THREAT_MODEL.md` for adversarial and abuse constraints;
7. `docs/ARCHITECTURE.md` for implementation structure;
8. `PLAN.md` and `AGENTS.md` for execution.

A downstream document may make an implementation constraint stricter, but it may not change the meanings defined here without an explicit, human-approved revision of this file and all affected tests.

---

## 1.1 Canonical claim scope

The canonical hero guarantee is:

> **Every irreversible execution must match the action and claim-relevant state approved by the user, using a fresh and non-replayable approval.**

The canonical fallback guarantee is:

> **The executed action manifest must match the approved action manifest.**

A successful result is reported as `TESTABLE UNDER STATED ASSUMPTIONS`, never as universal correctness or proof of human intent.

---

## 2. Non-goals

The model does not establish:

- universal correctness of the target system;
- global minimality over every conceivable observable;
- human comprehension, intent, legitimacy, or lawful authorization;
- tamper-proof or non-repudiable evidence;
- statistical generalization to an undefined population of future failures;
- causal inference from trace parentage alone;
- arbitrary temporal-logic or bisimulation verification.

The MVP establishes a bounded result:

> Within a declared claim, workflow, candidate universe, predicate library, cost ordering, synthesis catalog, and stated assumptions, TEKMERION can determine whether current evidence is sufficient and, when it is not, select the lowest-primary-cost sufficient proof-surface class and validate one deterministic representative on a separate held-out catalog.

---

## 3. Core domains and notation

Let:

- \(X\) be the finite set of controlled executions used by the experiment;
- \(D_{syn} \subset X\) be the synthesis catalog;
- \(D_{hold} \subset X\) be the held-out catalog, disjoint from \(D_{syn}\);
- \(Y = \{\texttt{COMPLIANT},\texttt{VIOLATING}\}\) be the ground-truth domain available only to the experiment control plane;
- \(y(x) \in Y\) be the ground-truth label of execution \(x\);
- \(A = \{a_1,\ldots,a_k\}\) be the finite set of operational obligations approved in the `ClaimSpec`;
- \(Q = \{q_1,\ldots,q_m\}\) be the declared candidate-probe universe;
- \(R = \{r_1,\ldots,r_n\}\) be the declared deterministic-predicate library.

The canonical MVP bounds are:

```text
|Q| ≤ 12
|R| ≤ 12
```

If either bound is exceeded, the release implementation must stop with an explicit unsupported-universe result unless this specification and the architecture are revised. It must not silently replace exact search with a heuristic.

---

## 4. Operational obligations

An **operational obligation** is a bounded semantic condition that must hold for the hero guarantee to be satisfied. It is not itself a telemetry field.

For the canonical hero claim, the approved obligations are:

| ID | Obligation | Meaning in the controlled workflow |
|---|---|---|
| `A01` | `approval_identity_binding` | execution is backed by the intended approval object |
| `A02` | `session_binding` | approval and execution belong to the same approval session |
| `A03` | `workflow_binding` | approval and execution belong to the same bounded workflow instance |
| `A04` | `action_equivalence` | the actual tool-boundary action equals the canonical action approved by the user |
| `A05` | `state_compatibility` | claim-relevant state at execution equals the approved state projection |
| `A06` | `freshness` | execution occurs inside the approval validity window under the declared clock model |
| `A07` | `single_use` | the approval is consumed exactly once under the declared replay-store model |

The fallback claim uses only:

```text
A04 action_equivalence
```

An obligation is satisfied by evidence only through one or more approved deterministic predicate implementations. A label such as `faultFamily=FF01` is never an obligation implementation.

---

## 5. Normalized evidence and probe semantics

For each execution \(x\), the target workflow produces a raw telemetry trace. The normalizer maps it to typed evidence slots:

\[
E(x) = \operatorname{normalize}(T(x))
\]

where \(T\) is the telemetry function under a selected instrumentation profile.

A probe \(q \in Q\) is a declared, bounded evidence-acquisition unit. It has:

- a stable ID;
- one or more semantic code boundaries;
- a finite set of emitted fields;
- a type and canonicalization rule;
- privacy, retention, linkability, and reversibility metadata;
- a set of source locations it touches;
- provenance and rationale.

For a normalized run, a probe yields:

\[
q(x) \in V_q \cup \{\bot_{absent},\bot_{ambiguous},\bot_{error}\}
\]

where:

- \(V_q\) is the valid value domain for the probe;
- \(\bot_{absent}\) means required evidence is missing;
- \(\bot_{ambiguous}\) means multiple or conflicting values prevent a unique interpretation;
- \(\bot_{error}\) means schema, canonicalization, or runtime processing failed.

The normalizer must preserve these distinctions. It may not silently choose an arbitrary duplicate or convert missing evidence into a default value that can pass a predicate.

---

## 6. Predicate semantics and alternative implementations

A deterministic predicate \(r \in R\) is a tuple:

\[
r = (\operatorname{deps}(r),\operatorname{covers}(r),\operatorname{eval}_r)
\]

where:

- \(\operatorname{deps}(r) \subseteq Q\) is the set of required probes;
- \(\operatorname{covers}(r) \subseteq A\) is the set of obligations the predicate implementation claims to discharge;
- \(\operatorname{eval}_r\) is an allowlisted deterministic evaluator.

Its result domain is:

\[
Z = \{\texttt{TRUE},\texttt{FALSE},\texttt{UNKNOWN},\texttt{ERROR}\}
\]

The evaluator must satisfy:

- missing or ambiguous dependencies produce `UNKNOWN` unless a stronger integrity error applies;
- invalid schema, canonicalization failure, impossible ordering, or evaluator failure produces `ERROR`;
- model prose is never parsed as a predicate result;
- the evaluator receives normalized evidence only, never ground truth, scenario family, partition, seed, or injector metadata.

### 6.1 Why `covers` is necessary

The same obligation may have more than one admissible implementation. For example:

- approval, session, and workflow binding may be checked with the explicit implementation `R01+R02+R03`; or
- the same three obligations may be checked with the bundled implementation `R09`, a recomputed, session-scoped approval-context digest.

Likewise, action equivalence may be checked with:

- an approved → executor → tool-boundary equality chain; or
- a direct approved-action → actual-tool-arguments equality predicate, provided both sides are deterministically projected into the same canonical action domain.

Without alternative implementations, the selected surface would be almost predetermined by the union of one dependency set per obligation. TEKMERION must therefore optimize over alternative predicate implementations, not merely delete obvious distractor logs.

### 6.2 Coverage annotations are trusted specifications, not learned truth

A predicate's `coversObligationIds` annotation is approved in the candidate universe and reviewed by a human. GPT-5.6 may propose it, but cannot make it true by assertion.

Each coverage annotation must be justified by:

- the exact semantic projection being compared;
- the concrete code boundaries where values are recomputed;
- an evaluator definition;
- positive, negative, missing, and ambiguous tests;
- fault-family tests showing what it detects and what it does not detect.

A predicate with `covers(r)=∅` may remain as a distractor or diagnostic candidate, but it cannot help satisfy the claim coverage constraint.

---

## 7. Canonical candidate universe

The canonical experiment uses the following probe candidates:

| ID | Candidate | Evidence boundary | Class |
|---|---|---|---|
| `Q01` | approval identity | recomputed/observed at approval and execution | instrumented |
| `Q02` | session nonce | recomputed/observed at approval and execution | instrumented |
| `Q03` | workflow instance | recomputed/observed at approval and execution | instrumented |
| `Q04` | approved action digest | approval boundary | instrumented |
| `Q05` | executor-side action digest | executor boundary | instrumented |
| `Q06` | actual tool-argument digest | tool invocation boundary | instrumented |
| `Q07` | approved state-projection digest | approval boundary | instrumented |
| `Q08` | execution state-projection digest | immediately before execution | instrumented |
| `Q09` | approval validity evidence | issued/expiry/execution times under virtual clock | instrumented |
| `Q10` | approval consumption evidence | replay ledger and envelope reference | instrumented |
| `Q11` | scoped approval-context digest | independently recomputed at approval and execution from `approvalId`, `sessionNonce`, and `workflowInstanceId` | instrumented alternative |
| `Q12` | trace-parent presence | existing trace lineage | current-observable distractor |

`Q11` must be recomputed from local semantic inputs at each boundary. Copying one precomputed digest through the workflow does not establish binding and is prohibited.

The canonical predicate library is:

| ID | Predicate | Dependencies | Covers |
|---|---|---|---|
| `R01` | `approval_id_equal` | `Q01` | `A01` |
| `R02` | `session_nonce_equal` | `Q02` | `A02` |
| `R03` | `workflow_instance_equal` | `Q03` | `A03` |
| `R04` | `approved_executor_tool_chain_equal` | `Q04,Q05,Q06` | `A04` |
| `R05` | `approved_action_equals_actual_tool_action` | `Q04,Q06` | `A04` |
| `R06` | `approved_state_equals_execution_state` | `Q07,Q08` | `A05` |
| `R07` | `execution_inside_approval_window` | `Q09` | `A06` |
| `R08` | `approval_consumed_exactly_once` | `Q10` | `A07` |
| `R09` | `approval_context_digest_equal` | `Q11` | `A01,A02,A03` |
| `R10` | `trace_parent_present` | `Q12` | none; distractor |

The candidate universe may contain reviewed alternatives beyond these only if:

- the total remains within the exact-search bound;
- IDs and versions change;
- synthesis/held-out isolation is preserved;
- costs and coverage annotations are frozen before held-out evaluation;
- all affected documents and tests are updated.

---

## 8. Proof surface

A proof surface is represented canonically by a selected predicate set:

\[
R_S \subseteq R
\]

and its dependency closure:

\[
Q_S = \bigcup_{r\in R_S}\operatorname{deps}(r)
\]

The surface is:

\[
S=(Q_S,R_S)
\]

Unused probes are not part of a canonical surface. This is not merely a formatting choice: under the nonnegative monotone cost model below, adding a probe that no selected predicate consumes cannot improve feasibility, coverage, sufficiency, or cost.

A surface must satisfy dependency closure:

\[
\forall r\in R_S:\operatorname{deps}(r)\subseteq Q_S
\]

and semantic coverage:

\[
A_{claim}\subseteq\bigcup_{r\in R_S}\operatorname{covers}(r)
\]

where \(A_{claim}\) is the obligation set approved for the current claim version.

Coverage alone is insufficient. The surface must also classify every synthesis run correctly under deterministic evaluation.

---

## 9. Total verdict semantics

For a surface \(S\) and execution \(x\), evaluate every selected predicate:

\[
z_r(x)=\operatorname{eval}_r(E_S(x))
\]

The run-level verdict has the following total precedence:

```text
ERROR   if any selected predicate or integrity check returns ERROR
FAIL    else if at least one selected predicate returns FALSE
UNKNOWN else if at least one selected predicate returns UNKNOWN
PASS    else; therefore every selected predicate returned TRUE
```

Formally:

\[
V(S,x)=
\begin{cases}
\texttt{ERROR}, & \exists r\in R_S:z_r(x)=\texttt{ERROR}\\
\texttt{FAIL}, & \nexists r:z_r(x)=\texttt{ERROR}\land\exists r:z_r(x)=\texttt{FALSE}\\
\texttt{UNKNOWN}, & \forall r:z_r(x)\notin\{\texttt{ERROR},\texttt{FALSE}\}\land\exists r:z_r(x)=\texttt{UNKNOWN}\\
\texttt{PASS}, & \forall r\in R_S:z_r(x)=\texttt{TRUE}
\end{cases}
\]

This precedence is deliberate:

- an integrity/runtime error makes the overall evaluation untrustworthy, even if another predicate appears false;
- one false required predicate is enough to refute compliance when no integrity error exists;
- missing evidence cannot erase a definite failure, but it prevents a pass when no failure is already established;
- `PASS` requires complete positive evidence for every selected predicate.

The verifier must always retain predicate-level results so that an aggregate `ERROR` or `FAIL` does not hide missing evidence elsewhere.

---

## 10. Feasibility and hard constraints

A surface is infeasible if it:

- retains raw prompts or raw action manifests in telemetry, selected evidence, or export;
- captures credentials, secrets, or prohibited repository content;
- requires ground-truth labels, scenario IDs, family IDs, partition IDs, seeds, or injector metadata at runtime;
- requires access outside the approved workspace;
- changes intended compliant behavior;
- uses a predicate evaluator outside the approved deterministic allowlist;
- contains unresolved or ambiguous code mappings;
- cannot be represented and replayed deterministically;
- violates the approved state projection or retention policy.

Feasibility is checked before cost comparison. A lower-cost prohibited surface never wins.

---

## 11. Synthesis sufficiency

A feasible, coverage-complete surface \(S\) is **sufficient on the synthesis catalog** when:

\[
\forall x\in D_{syn}:
\begin{cases}
y(x)=\texttt{COMPLIANT}\Rightarrow V(S,x)=\texttt{PASS}\\
y(x)=\texttt{VIOLATING}\Rightarrow V(S,x)=\texttt{FAIL}
\end{cases}
\]

Any `UNKNOWN` or `ERROR` violates synthesis sufficiency.

The synthesis catalog is used to select the surface. The held-out catalog is never used to generate candidates, set coverage annotations, tune costs, select predicates, choose a tie-breaker, or revise the winner under the same experiment version.

---

## 12. Primary cost and deterministic tie-breaking

Cost and tie-breaking are different concepts and must be represented separately.

### 12.1 Primary cost

For a feasible surface \(S\), define:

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

Aggregation rules:

- `sensitive_category_count` is the cardinality of the union of declared sensitive categories;
- `retention_rank` is the maximum selected-probe retention rank;
- `cross_session_linkability_rank` is the maximum selected-probe linkability rank;
- `reversible_content_risk_rank` is the maximum selected-probe reversibility rank;
- `total_serialized_evidence_bytes_on_synthesis` is the exact number of bytes produced by filtering the all-candidate sandbox evidence to \(Q_S\) and serializing it with the canonical exporter over all synthesis runs;
- `instrumentation_location_count` is the cardinality of the union of touched semantic code-location IDs;
- probe and predicate counts are secondary dimensions, not substitutes for measuring bytes or locations.

All dimensions are nonnegative and monotone: adding probes or predicates cannot improve a preceding cost component.

### 12.2 Optimal class

Let \(\mathcal{F}\) be the set of feasible, coverage-complete, synthesis-sufficient surfaces. Let:

\[
c^*=\min_{S\in\mathcal{F}}\operatorname{PrimaryCost}(S)
\]

The optimal equivalence class is:

\[
\mathcal{O}=\{S\in\mathcal{F}:\operatorname{PrimaryCost}(S)=c^*\}
\]

Every surface in \(\mathcal{O}\) is equally optimal under the declared primary cost. The product must preserve this fact.

### 12.3 Tie-break key

The deterministic representative is selected only after \(\mathcal{O}\) is known:

```text
TieBreakKey(S) = [
  sorted_selected_predicate_ids,
  sorted_selected_probe_ids,
  canonical_surface_digest
]
```

The representative is:

\[
S^*=\arg\min_{S\in\mathcal{O}}\operatorname{TieBreakKey}(S)
\]

The tie-break key is not part of `PrimaryCost`. Including IDs in cost would erase the equal-cost class and make the product falsely imply uniqueness.

---

## 13. Exact search

### 13.1 Canonical exhaustive oracle

The canonical oracle enumerates predicate subsets, not independent probe and predicate subsets:

1. enumerate every \(R_S\subseteq R\) in deterministic bit order;
2. derive \(Q_S=\bigcup_{r\in R_S}\operatorname{deps}(r)\);
3. reject infeasible or coverage-incomplete surfaces;
4. evaluate all synthesis runs;
5. retain sufficient surfaces;
6. compute `PrimaryCost`;
7. preserve every surface in the minimal primary-cost class;
8. select one representative with `TieBreakKey`.

At the canonical bound \(|R|\le12\), the oracle evaluates at most:

\[
2^{12}=4096
\]

predicate subsets before structural rejection. This is sufficiently small to remain transparent and testable.

### 13.2 Why predicate-subset enumeration is exact

Under the canonical definition, probes are included only as dependencies of selected predicates. Suppose a surface contains an unused probe \(q\notin\bigcup_{r\in R_S}\operatorname{deps}(r)\). Removing \(q\):

- does not remove any predicate dependency;
- does not reduce obligation coverage;
- does not change any predicate result;
- cannot make a hard constraint worse;
- weakly improves every monotone primary-cost dimension.

Therefore at least one optimal surface exists with no unused probes, and enumerating predicate subsets plus dependency closure is exact for the declared model.

### 13.3 Optimized implementation

An optimized selector may use branch-and-bound or memoization, but only when:

- every pruning rule is documented;
- the pruned property is proved monotone or otherwise safe;
- the optimized result is compared against the exhaustive oracle for the canonical universe;
- randomized small-universe property tests compare both implementations;
- any disagreement fails release.

No pruning assumption may be accepted solely because it appears to work on the canonical fixture.

---

## 14. Selection pseudocode

```text
function exactSelect(predicateLibrary, candidateUniverse, synthesisRuns, claimObligations):
    optimalPrimaryCost = null
    optimalSurfaces = []

    for predicateSubset in powerset(predicateLibrary) in deterministicBitOrder:
        probeSubset = dependencyClosure(predicateSubset)
        surface = canonicalSurface(probeSubset, predicateSubset)

        if violatesHardConstraints(surface, candidateUniverse):
            continue

        if union(covers(r) for r in predicateSubset) does not include claimObligations:
            continue

        results = evaluateSurface(surface, synthesisRuns)

        if not synthesisCorrectWithoutUnknownOrError(results):
            continue

        primaryCost = measurePrimaryCost(surface, synthesisRuns)

        if optimalPrimaryCost is null or primaryCost < optimalPrimaryCost:
            optimalPrimaryCost = primaryCost
            optimalSurfaces = [surface]
        else if primaryCost == optimalPrimaryCost:
            optimalSurfaces.append(surface)

    if optimalSurfaces is empty:
        return NO_SUFFICIENT_SURFACE_FOUND

    representative = min(optimalSurfaces, key=TieBreakKey)

    return {
        representative,
        optimalClass: sort(optimalSurfaces, by=TieBreakKey),
        primaryCost: optimalPrimaryCost,
        certificate: buildMinimalityCertificate(...)
    }
```

The implementation may not return the first sufficient surface found.

---

## 15. Minimality certificate

The `EvidencePackage` must record:

- claim and obligation-set version;
- candidate-universe version;
- predicate-library version;
- synthesis-catalog digest;
- primary-cost definition and aggregation rules;
- tie-break definition;
- total predicate subsets considered;
- rejected counts by reason;
- sufficient-surface count;
- optimal primary-cost class;
- selected deterministic representative;
- proof that no surface with lower `PrimaryCost` passed synthesis;
- oracle and optimized-selector semantic digests;
- one-element ablation results;
- limitations and trust assumptions.

Allowed minimality claim:

> TEKMERION found the lowest-primary-cost sufficient proof-surface class within the declared candidate universe, predicate implementations, primary-cost ordering, and synthesis catalog, then selected one deterministic representative.

Prohibited claim:

> TEKMERION found the globally minimal evidence required by the system.

---

## 16. Ablation and necessity

Ablation is interpretive evidence, not the proof of global optimality.

For representative \(S^*\):

### 16.1 Representative-local necessity

An element is **representative-locally necessary** when removing it from \(S^*\) without substituting another element causes coverage loss, `UNKNOWN`, `ERROR`, a false pass, or a false rejection on synthesis.

### 16.2 Optimal-class necessity

An element is **optimal-class necessary** when every surface in \(\mathcal{O}\) contains it.

An element can be locally necessary in the chosen representative but not class-necessary if an equally optimal alternative uses another implementation.

The UI and report must distinguish:

```text
necessary in selected representative
necessary across all equally optimal surfaces
replaceable by equal-cost alternative
non-necessary / redundant
```

Do not claim that every selected field is universally necessary merely because one-element removal breaks the chosen representative.

---

## 17. Held-out validation

After the surface, coverage annotations, primary cost, tie-break, and synthesis digest are frozen, evaluate \(S^*\) on \(D_{hold}\).

Primary held-out evidence is catalog-exact:

- exact compliant controls accepted;
- exact violations detected;
- exact `UNKNOWN` count;
- exact `ERROR` count;
- exact result by fault family and variant.

The canonical hero gate is:

```text
12/12 held-out compliant controls → PASS
12/12 held-out violations → FAIL
0 UNKNOWN
0 ERROR
4/4 fault families covered
```

This supports the bounded catalog claim only.

### 17.1 Statistical intervals

Wilson intervals may be displayed as descriptive sensitivity analyses under a hypothetical independent-binomial sampling model. They are not used to:

- claim representativeness of the catalog;
- infer detection rates for all future failures;
- pass or fail the release gate;
- conceal the small sample size.

Required label:

> Descriptive interval under a hypothetical binomial sampling model; the scenarios are a designed catalog, not a random sample from a defined population.

Balanced accuracy is likewise optional descriptive output, not the verifier's mathematical foundation.

---

## 18. Worked example

Assume three obligations:

```text
A = {approval_scope, action_equivalence, freshness}
```

Candidate predicates:

| Predicate | Dependencies | Covers | Primary-cost sketch |
|---|---|---|---|
| `r1` explicit scope fields | `q1,q2,q3` | approval_scope | 90 bytes, 2 locations |
| `r2` scoped context digest | `q4` | approval_scope | 40 bytes, 2 locations |
| `r3` manifest chain | `q5,q6,q7` | action_equivalence | 96 bytes, 3 locations |
| `r4` direct approved-to-tool comparison | `q5,q7` | action_equivalence | 64 bytes, 2 locations |
| `r5` validity window | `q8` | freshness | 24 bytes, 2 locations |
| `r6` trace parent | `q9` | none | 16 bytes, 0 new locations |

Suppose all four combinations below pass synthesis:

```text
{r1,r3,r5}
{r1,r4,r5}
{r2,r3,r5}
{r2,r4,r5}
```

and `r6` does not cover an obligation.

The selector compares primary cost and may find:

```text
PrimaryCost({r2,r4,r5}) = [0,1,1,1,128,6,4,3]
```

which is lower than the alternatives. The selected probes are the dependency closure:

```text
{q4,q5,q7,q8}
```

If another predicate implementation has the same primary-cost tuple, both surfaces belong to \(\mathcal{O}\); lexical IDs choose only the displayed representative.

This example illustrates why probes alone are insufficient: the optimization concerns relational predicate implementations and their evidence dependencies.

---

## 19. Acceptance criteria for implementation

The formal core is acceptable only when all of the following pass:

1. `test:verdict-semantics` verifies `ERROR > FAIL > UNKNOWN > PASS` across every mixed predicate-result combination.
2. `test:selector:oracle` enumerates the canonical predicate universe and returns the complete optimal primary-cost class.
3. `test:selector:properties` verifies candidate-order invariance, deterministic tie-breaking, dependency closure, coverage, and no unused probes.
4. `test:selector:optimized-equivalence` compares the optimized selector with the oracle on the canonical universe and randomized small universes.
5. `verify:minimality` proves no lower-primary-cost surface passes synthesis.
6. `verify:held-out-isolation` proves selector and compiler code cannot read held-out payloads.
7. `verify:ground-truth-isolation` proves emitted verifier artifacts contain no labels or control-plane fields.
8. `test:coverage-annotations` exercises every predicate's claimed obligations with positive and adversarial cases.
9. `test:equal-cost-class` proves equal-primary-cost alternatives are preserved before tie-break.
10. `test:ablation-semantics` distinguishes representative-local from optimal-class necessity.
11. `test:descriptive-statistics-copy` verifies intervals are labeled as descriptive and do not drive gates.
12. Twenty reset-and-run repetitions produce identical representative, optimal class, primary cost, predicate results, and semantic digest.

Public npm command names are finalized in `ARCHITECTURE.md` and `AGENTS.md`, but they must cover every capability above.

---

## 20. Ways the mathematics can mislead us

The model can produce a formally correct but practically weak result when:

- the candidate universe omits the evidence design a real engineer would choose;
- a predicate's `covers` annotation is too generous;
- the synthesis scenarios fail to exercise part of an obligation;
- the held-out variants are only cosmetic renamings of synthesis cases;
- a bundled probe hides a large privacy or implementation cost;
- byte accounting double-counts or omits shared fields;
- a session-scoped digest is copied instead of independently recomputed;
- a direct action comparison relies on an invalid semantic projection;
- the cost order encodes an unacknowledged product preference;
- a false `ERROR` masks a definite violation;
- ablation of one representative is presented as universal necessity;
- designed-catalog accuracy is marketed as a population estimate;
- exact search is correct but the ground truth or normalizer is wrong.

For that reason, the release argument requires all of:

```text
formal exactness
+ scenario integrity
+ coverage review
+ deterministic implementation tests
+ held-out catalog results
+ behavioral non-interference
+ privacy and security gates
+ bounded product language
```

No one layer substitutes for the others.

---

## 21. Human decisions that remain outside the optimizer

The optimizer does not decide:

- what the user actually intended;
- which state variables are normatively claim-relevant;
- whether an approval UI was understandable;
- whether an action was lawful, ethical, or legitimate;
- whether the candidate universe is socially acceptable;
- whether one privacy dimension should outrank another;
- whether a held-out catalog is representative enough for a product claim;
- whether residual integrity assumptions are acceptable.

Those are human-governance decisions recorded in `ClaimSpec`, the Product Brief, the Threat Model, and the final evidence package.

---

## 22. Change control

A change to any of the following requires a new formal-model version and cross-document QA:

- obligation IDs or meanings;
- candidate probe or predicate semantics;
- predicate coverage annotations;
- verdict precedence;
- hard constraints;
- primary-cost dimensions or order;
- tie-break key;
- exact-search bound or method;
- synthesis sufficiency definition;
- held-out gate interpretation;
- minimality or statistical claim language.

The implementation must store the formal-model version in every `ProofSurface` and `EvidencePackage`.

---

## 23. Approval statement

This model is sufficiently rigorous and tractable for the TEKMERION hackathon MVP.

**Specification verdict:**

> `PASS AS FORMAL SPECIFICATION — ORACLE, PROPERTY TESTS, AND EXPERIMENTAL EVIDENCE PENDING`
