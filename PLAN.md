# TEKMERION — Build Week Execution Plan

**File:** `PLAN.md`  
**Version:** 1.1  
**Status:** QA-passed revised execution plan; formal-model alignment complete; ready for Codex planning and implementation  
**Date:** 2026-07-19  
**Official deadline:** 2026-07-21 17:00 PDT / 18:00 America/Mexico_City  
**Internal submission target:** 2026-07-21 15:00 America/Mexico_City  
**Team assumption:** one primary builder, one primary Codex thread  

---

## 0. Mission

Build a working hackathon MVP of:

> **TEKMERION — The Proof Surface Compiler**

The MVP receives an operational guarantee for a controlled agentic deployment workflow, demonstrates when the existing telemetry cannot evaluate that guarantee, uses GPT-5.6 to compile semantic evidence candidates tied to code, uses Codex to materialize a reviewable patch, deterministically selects a scenario-minimal proof surface, validates it on held-out faults, and provides a no-key judge replay.

The plan prioritizes a complete vertical product path over breadth. Any feature that does not strengthen the three-minute demonstration, deterministic experiment, judge reproducibility, or required Codex/GPT-5.6 evidence is secondary.

---

## 1. Source-of-truth order

Before coding, Codex must read:

1. `docs/PRODUCT_BRIEF.md`
2. `docs/PRD.md`
3. `docs/NFR.md`
4. `docs/FORMAL_MODEL.md`
5. `docs/EXPERIMENT.md`
6. `docs/THREAT_MODEL.md`
7. `docs/ARCHITECTURE.md`
8. this `PLAN.md`
9. `AGENTS.md`

No implementation shortcut may silently redefine the hero guarantee, status language, model/verifier boundary, held-out split, privacy position, or minimality claim.

---

## 2. Frozen product scope

### 2.1 Hero guarantee

> **Every irreversible execution must match the action and claim-relevant state approved by the user, using a fresh and non-replayable approval.**

### 2.2 Reference workflow

```text
Planner → Approval UI → Executor → Simulated deploy tool
```

### 2.3 Required violation families

```text
FF01 Manifest drift
FF02 Stale-state execution
FF03 Approval replay
FF04 Tool-argument mutation
```

### 2.4 Fallback guarantee

> **The executed action manifest must match the approved action manifest.**

The fallback preserves the complete TEKMERION loop. It may reduce fault families and predicates, but it cannot become a hand-coded two-hash demo with no GPT-5.6 code mapping, no Codex patch, no exact selection, or no held-out validation.

### 2.5 Final success state

```text
TESTABLE UNDER STATED ASSUMPTIONS
```

Never use `PROVED CORRECT`, `TAMPER-PROOF`, `HUMAN INTENT VERIFIED`, `GLOBALLY MINIMAL`, or equivalent language.

Canonical privacy constraint: no raw prompts or raw action manifests may be retained in telemetry, the selected proof surface, or exported evidence.

---

## 3. Critical-path deliverables

By code freeze, the repository must contain:

1. controlled TypeScript deployment workflow;
2. four deterministic fault injectors or an explicitly activated fallback;
3. generic baseline OpenTelemetry/JSONL evidence;
4. paired compliant/violating baseline comparison;
5. schema-valid recorded `ClaimSpec` and candidate universe;
6. at least one live GPT-5.6 compilation artifact and product code path;
7. exact deterministic selector and verifier;
8. structured `PatchSpec` plus Codex-produced reviewed diff;
9. synthesis, held-out, ablation, behavior, privacy, and overhead results;
10. working browser UI and CLI verifier;
11. `npm run judge` without API key;
12. `npm run validate` release path;
13. README, judge guide, build evidence, submission checklist;
14. public video under three minutes;
15. Devpost entry and primary `/feedback` Session ID.

---

## 4. Time model

This plan uses two clocks:

- **elapsed engineering hours** from repository bootstrap, which remain valid if work starts late;
- **calendar deadlines** that protect submission time.

The maximum safe implementation budget is approximately 30 focused engineering hours plus 6 hours for documentation, video, upload, and submission. Work beyond that budget must come from `SHOULD` or `COULD`, not submission buffer.

### 4.1 Hard calendar boundaries

| Time in Mexico City | Boundary |
|---|---|
| July 20, 22:00 | product feature freeze; only fixes and evidence afterward |
| July 21, 12:00 | code freeze and release candidate tag/commit |
| July 21, 14:00 | final video file complete and upload started |
| July 21, 15:00 | internal Devpost submission target |
| July 21, 18:00 | official deadline; buffer only, not planned work |

If the implementation schedule slips, reduce scope immediately. Do not consume the final three-hour submission buffer for feature work.

---

## 5. Preflight before the primary Codex goal

### Checkpoint P0 — Repository and governance — elapsed hours 0–2

**Actions**

```bash
cd /home/gila/code/tekmerion
pwd
git status
git init -b main                 # only if not already initialized
mkdir -p docs hackathon
```

Place approved files:

```text
docs/PRODUCT_BRIEF.md
docs/PRD.md
docs/NFR.md
docs/FORMAL_MODEL.md
docs/EXPERIMENT.md
docs/ARCHITECTURE.md
docs/THREAT_MODEL.md
PLAN.md
AGENTS.md
```

Create lightweight skeletons:

```text
README.md
docs/BUILD_LOG.md
hackathon/JUDGE_GUIDE.md
hackathon/BUILD_EVIDENCE.md
hackathon/DEMO_SCRIPT.md
hackathon/DEVPOST.md
hackathon/SUBMISSION_CHECKLIST.md
```

Capture environment:

```bash
node --version
npm --version
git --version
uname -a
printf '%s\n' "$WSL_DISTRO_NAME"
```

**Required first commits**

```text
docs: freeze TEKMERION product specification
docs: add architecture threat model and execution plan
chore: initialize Build Week repository
```

**Exit criteria**

- repository is under `/home/gila/code/tekmerion`;
- all governing documents are committed;
- `.gitignore` covers `.env*`, `.tekmerion/`, `artifacts/`, keys, and local results as designed;
- no secret exists in Git;
- primary Codex thread is opened on this repository;
- `docs/BUILD_LOG.md` has the start timestamp and pre-existing concept disclosure.

**Kill gate K0**

Do not run `/goal` if the repository root, source documents, or Git baseline are ambiguous.

---

## 6. Codex session strategy

### 6.1 Primary thread

Use one primary Codex thread for the majority of core work. Use the ChatGPT desktop Codex workspace or CLI in WSL, but do not let two agents write the same worktree concurrently.

### 6.2 Start with `/plan`

Ask Codex to inspect the repository and produce an implementation plan constrained by the committed documents. Reject any plan that adds databases, Collector/Jaeger, Docker, arbitrary-repo support, live autonomous patching, or a learned verifier.

### 6.3 Approved `/goal`

```text
/goal Build the TEKMERION hackathon MVP defined by the committed source-of-truth documents.

The finished project must:
- implement the controlled Planner → Approval → Executor deployment workflow;
- generate compliant and violating executions for FF01–FF04, or activate the documented fallback at a kill gate;
- show that baseline telemetry cannot evaluate the bounded guarantee without leaking ground truth;
- use GPT-5.6 Sol through the Responses API to produce a schema-validated ClaimSpec and candidate probes/predicates tied to real code locations;
- use a recorded validated model fixture for no-key judge replay;
- produce a structured PatchSpec and a real reviewed instrumentation diff materialized with Codex;
- implement the normative `FORMAL_MODEL.md`, including seven hero obligations, predicate dependency closure, total verdict precedence, separate `PrimaryCost` and `TieBreakKey`, a complete optimal class, and an exhaustive predicate-subset oracle;
- if an optimized selector is added, prove exact agreement with the oracle on the canonical and randomized small universes;
- preserve the synthesis/held-out split and run representative-local/optimal-class ablation, behavioral regression, privacy scans, and overhead measurement;
- expose npm run judge and npm run verify:claim without an API key;
- pass the release commands and comply with AGENTS.md;
- stop and report immediately when a PLAN.md kill gate fails rather than widening scope or hiding the failure.

Do not add infrastructure or product scope outside the MUST path. Do not change the hero guarantee, status language, privacy constraints, or model/verifier boundary without explicit human approval.
```

### 6.4 Session evidence

After every major checkpoint, update:

```text
docs/BUILD_LOG.md
hackathon/BUILD_EVIDENCE.md
```

Before submission, run `/feedback` in the primary thread and record the Session ID in `hackathon/SUBMISSION_CHECKLIST.md`.

---

## 7. Implementation sequence

## Phase 1 — Vertical slice — elapsed hours 2–6

**Goal:** prove the architecture with one compliant and one manifest-drift pair before building breadth.

### Tasks

1. Bootstrap npm workspaces, strict TypeScript, Next.js app, Vitest, and basic scripts.
2. Implement domain schemas for `ActionManifest`, `ApprovalEnvelope`, `OperationalObligation`, `ClaimSpec`, telemetry, probe, predicate, `PrimaryCostVector`, `TieBreakKey`, `ProofSurface`, `SelectionCertificate`, and verdict.
3. Implement deterministic virtual clock, seeded IDs, and reset.
4. Implement minimal planner, approval, executor, and simulated deploy tool.
5. Emit baseline spans/events to local JSONL.
6. Implement one `FF01` manifest-drift injector.
7. Normalize baseline traces and show exact matched equivalence.
8. Add provisional approved/executed manifest digest probes and equality predicate.
9. Implement the formal verdict truth table and verify `ERROR > FAIL > UNKNOWN > PASS`, including mixed predicate outcomes.
10. Add one unit test per critical function and one integration test for the pair.

### Checkpoint evidence

```text
npm run typecheck
npm run test:unit
npm run test:integration
```

Record one baseline JSONL, one patched JSONL, and one result fixture.

### Kill gate K1 — elapsed hour 6

**Continue hero path only when:**

- baseline pair is matched and untestable for semantic reasons;
- patched pair is deterministically decidable;
- no ground-truth field reaches verifier;
- reset reproduces result;
- OpenTelemetry works without Collector.

**If it fails:** simplify package layout and UI, not the deterministic core. If the workflow itself is unstable, stop adding features until this slice passes.

---

## Phase 2 — Full scenario runner and baseline — elapsed hours 6–10

**Goal:** implement all four fault families and the committed scenario catalog mechanics.

### Tasks

1. Implement `FF02` stale-state injectors and benign non-projected state control.
2. Implement `FF03` replay ledger, session/workflow binding, expiry boundaries.
3. Implement `FF04` executor-to-tool argument mutation.
4. Implement scenario catalog schema, fixed seeds, partitions, and control-plane ground truth.
5. Enforce matched event counts and generic status.
6. Add leakage tests for labels, family, scenario ID, count, timing, and status.
7. Implement baseline analyzer and `UNTESTABLE WITH CURRENT EVIDENCE` result.
8. Preserve `ALREADY TESTABLE` route for a sufficient baseline fixture.

### Kill gate K2 — elapsed hour 10

**Pass when:** 12 synthesis pairs run deterministically; all baseline traces are untestable or normalized-equivalent for the intended reason; no injector metadata leaks.

**Fallback trigger:** if replay/state implementation consumes more than two additional hours or remains ambiguous, freeze the fallback claim and retain FF01 plus the strongest stable FF04 variations. Document the narrowed catalog before proceeding.

---

## Phase 3 — GPT-5.6 compiler and recorded fixture — elapsed hours 10–14

**Goal:** make GPT-5.6 structurally meaningful without putting the model in the verdict path.

### Tasks

1. Implement strict Zod schema for compiler output.
2. Build symbol index for the controlled repository.
3. Create allowlisted, injection-resistant prompt construction.
4. Implement `OpenAIClaimCompiler` with `gpt-5.6-sol`, structured output, one bounded retry, provenance.
5. Implement `RecordedClaimCompiler` using the same validator.
6. Execute at least one live call with synthetic repo excerpts.
7. Review/edit candidate universe; preserve model artifact and human decisions.
8. Freeze the canonical bounded universe with seven obligations, at least two alternative predicate implementations, at least one semantically irrelevant distractor, and rejected raw-content alternatives; do not hard-code the expected winning IDs.
9. Add prompt-injection, invented-path, malformed-output, and prohibited-candidate tests.

### Kill gate K3A — elapsed hour 14

**Pass when:** live and recorded outputs validate; real code locations resolve; no prohibited content/path survives; model output is clearly provenance-labeled.

**If live API is unavailable:** keep the implemented live path, record the error, and use the reviewed fixture for build/replay. Do not pretend the recorded artifact was generated live during judging.

---

## Phase 4 — Exact selector, verifier, and experiment — elapsed hours 14–20

**Goal:** produce the scientific core and decide whether the hero guarantee survives.

### Tasks

1. Implement all supported predicate evaluators and validate every `coversObligationIds` annotation with positive, negative, missing, ambiguous, and fault-family tests.
2. Instrument the full allowed candidate universe in sandbox profile.
3. Measure exact surface costs from filtered candidate-all evidence, using field/location unions and the frozen primary-cost ordering.
4. Implement hard constraints, `PrimaryCostVector`, and a separate `TieBreakKey`; stable IDs must not enter primary cost.
5. Implement the exhaustive predicate-subset oracle and derive probe dependency closure; no unused probe may appear in a canonical surface.
6. Implement randomized property tests for order invariance, coverage, dependency closure, equal-primary-cost preservation, and verdict precedence.
7. Add an optimized selector only if it agrees exactly with the oracle; otherwise keep the oracle as the release path.
8. Generate a selection certificate containing the complete optimal primary-cost class and one deterministic representative.
9. Run 12 synthesis pairs and freeze the representative, optimal class, coverage annotations, cost model, and split digest.
10. Load and run 12 held-out pairs.
11. Compute catalog-exact counts, detection stage, family coverage, and descriptively labeled intervals that do not drive gates.
12. Run representative-local and optimal-class ablations plus behavioral regression.
13. Run raw-content canary scan.

### Kill gate K3B — elapsed hour 20

**Hero pass when:**

- synthesis: 12/12 compliant pass and 12/12 violations fail;
- held-out: 12/12 compliant pass and 12/12 violations fail;
- every family is 3/3;
- no `UNKNOWN` or `ERROR`;
- all seven hero obligations are covered by reviewed predicate implementations;
- the exhaustive oracle returns the complete minimal-primary-cost class;
- any optimized selector exactly matches the oracle;
- the tie-break chooses one representative only after equal-primary-cost alternatives are preserved;
- candidate-order permutation leaves class and representative unchanged;
- no fixed probe-count threshold is used as a gate; cardinality is reported as a secondary cost dimension;
- every selected element is classified as representative-local, class-necessary, replaceable, or redundant;
- raw-content canaries are zero;
- compliant behavior is unchanged.

**Immediate fallback when:** action equivalence is stable but state, freshness, or replay obligations fail. Freeze the narrower `A04` claim, regenerate a clean synthesis/held-out version, and stop advertising full approval provenance.

**Stop/no-go for current thesis when:** success requires raw content, labels, hard-coded scenario IDs, false coverage annotations, unsound pruning, IDs inside primary cost, or post-hoc held-out edits.

---

## Phase 5 — Patch materialization — elapsed hours 20–23

**Goal:** close the loop from candidate evidence to a real repository change.

### Tasks

1. Generate `PatchSpec` from approved selected candidates and code mappings.
2. Generate `codex-task.md` with paths, symbols, tests, and prohibitions.
3. Ask Codex in the primary thread to materialize the instrumentation and verifier changes.
4. Review full diff and path policy.
5. Run `patch:check`, unit/integration/privacy/regression tests.
6. Compare all-candidate sandbox instrumentation with selected final patch.
7. Record accepted diff, commit, Codex contribution, and human decision.
8. Create sanitized replay patch artifact.

### Kill gate K4 — elapsed hour 23

Pass only when the diff is real, reviewable, workspace-confined, behavior-preserving, and sufficient for the frozen experiment. A `PatchSpec` without materialized code is not enough.

---

## Phase 6 — Product UI and judge path — elapsed hours 23–28

**Goal:** turn the scientific core into a coherent product experience.

### Tasks in order

1. One-page/stepper shell and mode label.
2. Claim and compiled semantics screen.
3. Aligned baseline pair and blindness diagnosis.
4. Candidate probes/predicates with selected/rejected rationale.
5. PatchSpec and recorded Codex diff.
6. Exact selection result and minimality qualification.
7. Held-out/ablation/privacy/overhead views.
8. Final status, assumptions, limitations, export.
9. Reset and replay.
10. English copy, keyboard/focus/status-without-color checks.
11. `npm run judge` wrapper and Playwright canonical path.

Use simple tables, aligned stage cards, and compact diagrams. Do not add a generic trace dashboard, animation framework, or complex graph library before the route works.

### Kill gate K5 — elapsed hour 28

Pass when a clean local user can complete the canonical route in under 170 seconds with no API key and understand:

```text
claim → indistinguishable worlds → missing evidence → Codex patch →
minimal surface → held-out validation → bounded result
```

If UI work slips, collapse to one page with precomputed phase artifacts and working buttons. Preserve CLI, experiment, and evidence package.

---

## Phase 7 — Hardening and release candidate — elapsed hours 28–32

### Tasks

1. Finish unit/integration/E2E/security suites.
2. Run 20 deterministic replays.
3. Run 100+ baseline and patched benchmark observations.
4. Run secret scan, privacy scan, dependency/license review.
5. Validate path traversal, symlink, prompt injection, XSS, missing/duplicate evidence.
6. Run clean checkout with API variables unset.
7. Verify loopback binding and no replay network requests.
8. Generate canonical sanitized EvidencePackage.
9. Run accessibility checks at required viewports/zoom.
10. Execute README instructions verbatim in a clean shell.

### Release command

```bash
npm run validate
npm run test:e2e
npm run benchmark
npm run build
npm run judge
npm run verify:claim
```

### Kill gate K6 — elapsed hour 32 / no later than July 21 12:00

Pass only when NFR release gates N1–N6 and security gates S1–S5 are satisfied or the claim has been explicitly narrowed. Tag or record the release commit. After this gate, no feature work.

---

## Phase 8 — Submission assets — elapsed hours 32–36

### 8.1 README

Complete sections:

1. one-sentence product definition;
2. problem and hero claim;
3. three-minute visual overview;
4. architecture;
5. installation and supported platform;
6. `npm run judge` and `npm run verify:claim`;
7. live GPT-5.6 mode and required environment variable;
8. how GPT-5.6 is used inside the product;
9. how Codex built/materialized the project;
10. at least three human decisions;
11. experiment and actual results;
12. privacy/security boundaries;
13. assumptions and limitations;
14. pre-existing concept vs Build Week implementation;
15. license and third-party notices.

### 8.2 Judge guide

One page:

```text
Supported: Ubuntu 24.04 / WSL2, Node 24
Install: npm ci
Replay: npm run judge
Verify: npm run verify:claim
Expected URL/status/output
No API key required
Troubleshooting/reset
```

### 8.3 Video script — target 2:40–2:50

| Time | Content |
|---:|---|
| 0:00–0:18 | “Systems claim they honored approval, but their telemetry may be unable to prove it.” |
| 0:18–0:42 | Show claim and controlled workflow. |
| 0:42–1:05 | Run compliant and violating worlds; baseline traces look the same; status `UNTESTABLE`. |
| 1:05–1:32 | Show GPT-5.6 compiling the claim into semantic probes/predicates and real code locations. |
| 1:32–1:52 | Show PatchSpec and Codex-produced diff; explain human review. |
| 1:52–2:18 | Show exact selected surface, held-out results, ablation, zero raw content, overhead. |
| 2:18–2:38 | Final `TESTABLE UNDER STATED ASSUMPTIONS`; show judge command. |
| 2:38–2:50 | “TEKMERION does not add more telemetry. It adds the evidence the claim requires.” |

Audio must explicitly explain both Codex and GPT-5.6. Avoid copyrighted music and unnecessary third-party marks.

### 8.4 Devpost

Complete and verify:

- track: Developer Tools;
- English project description;
- repository URL/access;
- public YouTube URL;
- `/feedback` Session ID;
- testing instructions;
- supported platform;
- pre-existing research disclosure;
- no unsupported claims;
- project free/available through judging end.

### Kill gate K7 — internal 15:00 Mexico City

Submission is complete and independently opened from a non-owner/incognito context. The remaining official deadline window is only for Devpost/platform recovery.

---

## 8. Backlog

### MUST — build before release

- controlled deployment workflow and reset;
- hero claim or documented fallback;
- compliant and violating worlds;
- baseline generic telemetry and blindness diagnosis;
- four fault families for hero or frozen reduced fallback catalog;
- live GPT-5.6 code path and recorded validated fixture;
- semantic-to-code mapping;
- candidate probes/predicates and rejected alternatives;
- normative formal model, deterministic verifier, exhaustive selector oracle, complete optimal class, and separate tie-break;
- real PatchSpec and Codex materialized diff;
- synthesis/held-out isolation;
- held-out catalog validation plus representative-local and optimal-class ablation;
- behavior, privacy, overhead, reproducibility results;
- no-key judge mode and CLI verifier;
- core UI and EvidencePackage;
- security/path/prompt-injection/secret controls;
- README, judge guide, build evidence, video, repository access, session ID.

### SHOULD — build after all MUST gates are green

- user editing candidate costs/universe;
- Node 22 compatibility matrix;
- GitHub Actions;
- polished alternate-surface visualization;
- downloadable human-readable HTML evidence report;
- richer accessibility and error-state polish;
- hosted static replay if effortless and durable.

### COULD — only with surplus time

- programmatic Codex CLI/SDK adapter;
- GitHub Action packaging as a product;
- second guarantee example;
- richer dependency graph/React Flow visualization;
- hosted live compile.

### WON’T — prohibited for this build

- arbitrary repository support;
- database, Redis, queue, Docker Compose;
- OpenTelemetry Collector, Jaeger, Tempo, OpenInference;
- multi-user accounts/auth/billing;
- production deployment or real irreversible actions;
- learned compliance classifier;
- generalized causal inference or formal-methods engine;
- cryptographic attestation/non-repudiation;
- raw prompt/artifact logging;
- autonomous patch application or self-approval;
- broad SDK/platform abstraction;
- mobile/native app.

---

## 9. Feature deletion order under schedule pressure

Delete in this order:

1. hosted replay;
2. programmatic Codex invocation;
3. candidate editing;
4. complex graphs/animations;
5. HTML export beyond JSON + UI;
6. GitHub Actions and Node 22 claim;
7. secondary error-state polish;
8. nonessential benchmark breakdowns, while preserving NFR-required headline measurement;
9. hero fault families only through the documented fallback gate.

Never delete:

- live GPT-5.6 product path;
- recorded no-key replay;
- deterministic verdict and total precedence;
- exhaustive oracle and equal-primary-cost preservation;
- held-out isolation;
- real Codex-produced patch;
- no-raw-content rule;
- judge installation/testing path;
- required submission evidence.

---

## 10. Commit plan

Recommended commits:

```text
docs: freeze TEKMERION product specification
chore: bootstrap TypeScript monorepo and validation commands
feat(workflow): add deterministic approval-bound deployment simulator
feat(experiments): add paired scenarios and fault injectors
feat(telemetry): add baseline semantic trace exporter
feat(compiler): integrate GPT-5.6 ClaimSpec structured output
feat(proof): add formal obligations verdict semantics and exact selector oracle
feat(patching): generate and validate Codex PatchSpec
feat(instrumentation): apply selected proof-surface patch
feat(validation): add oracle equivalence held-out ablation privacy and benchmark reports
feat(web): add canonical judge replay experience
test: add security reproducibility and end-to-end release gates
docs: complete README judge guide and Build Week evidence
release: freeze OpenAI Build Week submission candidate
```

Each commit must leave the repository in a coherent state or state why it is an experimental checkpoint. Do not squash away the evidence that distinguishes conceptual work from Build Week implementation before submission.

---

## 11. Build log format

After every checkpoint append:

```text
Date/time:
Commit/working tree:
Checkpoint:
Codex contribution:
GPT-5.6 product artifact:
Human decision:
Commands run:
Results:
Risks/failures:
Next gate:
```

At minimum, preserve three concrete Codex contributions and three consequential human decisions tied to files or subsystems.

---

## 12. Validation matrix by checkpoint

| Checkpoint | Minimum commands |
|---|---|
| P0 | secret scan of docs/repo, Git status |
| K1 | typecheck, unit, integration, reset pair |
| K2 | scenario/leakage tests, baseline experiment |
| K3A | compiler schema/security tests, one live artifact |
| K3B | verdict truth table, coverage annotations, oracle, selector properties/equivalence, minimality, synthesis, held-out, class-aware ablation, privacy, behavior |
| K4 | patch check, diff review, regression suite |
| K5 | Playwright judge path, keyboard/viewport smoke |
| K6 | full validate, repro 20x, benchmark, build, clean clone |
| K7 | non-owner repo/video/Devpost access check |

A red command cannot be replaced by a screenshot of a successful earlier run.

---

## 13. Human decisions that must remain human

The project lead must explicitly approve:

- the operational-obligation set and any fallback reduction;
- each predicate's claimed obligation coverage and semantic projection;
- the lexicographic primary-cost ordering and aggregation rules;
- any change to verdict precedence, exact-search bound, tie-break, or held-out interpretation;

- final ClaimSpec and relevant state projection;
- any move from hero to fallback guarantee;
- candidate prohibitions and cost-vector version;
- patch paths and full diff;
- any new runtime dependency;
- any waiver allowed by NFR;
- final factual experiment claims;
- README/Devpost/video copy;
- repository visibility and license;
- submission and `/feedback` Session ID.

Codex may recommend; it may not silently make these decisions.

---

## 14. Risk register and response

| Risk | Early signal | Response |
|---|---|---|
| Project collapses to two hashes | only FF01 works; GPT role is prose | require tool-boundary/state/replay obligations or use honest fallback with full loop |
| Baseline accidentally leaks faults | event count/status differs | fix matched pairs before selection |
| Candidate universe or coverage annotations overfit | held-out failure; scenario-specific fields; implausible coverage | freeze split, review obligations/coverage, invalidate post-hoc result |
| Optimized selector is unsound | disagrees with oracle or drops equal-cost alternative | release the oracle path; block optimization; preserve evidence |
| GPT-5.6 output unstable | schema/path failures | bounded retry, recorded fixture, human-reviewed mapping |
| Patch unsafe | broad diff or dependency churn | narrow allowlist, reject, ask Codex for smaller patch |
| UI consumes schedule | core experiment incomplete after 20h | build one-page replay; stop visual polish |
| Overhead percentage unstable | baseline action too short | report absolute instrumentation cost and paired results; optimize selected path |
| Submission evidence forgotten | no session ID/build log/video copy | checklist from P0; capture continuously |
| WSL/app path mismatch | commands show `C:\` or `/mnt/c` | stop and reopen `/home/gila/code/tekmerion` |
| Dependency/security issue late | audit high/critical | upgrade/remove immediately; avoid optional dependency |

---

## 15. Definition of done

The hackathon MVP is done only when all statements below are true:

### Product

- a judge can see a bounded claim become untestable, patched, and testable under assumptions;
- the UI is coherent and the result is not a generic trace viewer;
- the patch and selected proof surface are inspectable.

### Scientific

- split and seeds are fixed;
- baseline blindness is nontrivial and leakage-free;
- the complete optimal primary-cost class is exact under the declared scope and independently produced by the oracle;
- tie-breaking is separate from cost and preserves equal-primary-cost alternatives;
- held-out and class-aware ablation results are factual and preserved;
- catalog-exact evidence is primary and statistical intervals are visibly descriptive;
- limitations and uncertainty are visible.

### Technical

- verifier is deterministic and model-independent;
- replay works without key/network/production side effects;
- commands and exit codes match docs;
- clean-clone release validation passes;
- no raw content or secret appears in evidence.

### Hackathon

- project meaningfully uses GPT-5.6 inside the product;
- Codex built the majority of core implementation in the recorded primary thread;
- README documents Codex, GPT-5.6, and human decisions;
- repository access works;
- public video is under three minutes with audio;
- `/feedback` Session ID is captured;
- submission is complete before the internal target.

---

## 16. Immediate first action

After copying this specification pack into the repository:

```bash
cd /home/gila/code/tekmerion
git status
git add AGENTS.md PLAN.md docs/
git commit -m "docs: freeze TEKMERION implementation specification"
```

Then open the repository in the primary Codex workspace, run `/plan`, compare its proposal to this document, and run the approved `/goal` only after resolving contradictions.

**Execution verdict:** `READY TO BUILD — KILL GATES ACTIVE`
