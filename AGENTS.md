# AGENTS.md — TEKMERION Repository Instructions

> **Version:** 1.1  
> **Date:** 2026-07-19  
> **Status:** QA-passed revised agent contract; formal-model alignment complete  

These instructions are binding for Codex and any coding agent operating in this repository. They apply from the repository root unless a more specific nested `AGENTS.md` is later approved for a subdirectory.

---

## 1. Mission

Build **TEKMERION — The Proof Surface Compiler** for OpenAI Build Week.

TEKMERION accepts a bounded operational guarantee and a runnable controlled workflow, generates compliant and violating executions, determines whether current telemetry can evaluate the guarantee, and materializes the scenario-minimal semantic evidence needed to make that bounded guarantee testable under stated assumptions.

The hackathon MVP is not a general observability platform. Its wedge is:

> **Approval-bound execution for an agentic deployment workflow.**

Hero guarantee:

> **Every irreversible execution must match the action and claim-relevant state approved by the user, using a fresh and non-replayable approval.**

Fallback guarantee, used only at a documented kill gate:

> **The executed action manifest must match the approved action manifest.**

---

## 2. Read before changing code

Read in this order:

1. `docs/PRODUCT_BRIEF.md`
2. `docs/PRD.md`
3. `docs/NFR.md`
4. `docs/FORMAL_MODEL.md`
5. `docs/EXPERIMENT.md`
6. `docs/THREAT_MODEL.md`
7. `docs/ARCHITECTURE.md`
8. `PLAN.md`
9. this file

When documents conflict, use that precedence and report the conflict. Do not silently choose the more convenient requirement.

Do not change the hero guarantee, obligation set, state projection, verdict precedence, primary-cost order, tie-break semantics, exact-search bound, held-out split, privacy rules, model/verifier boundary, or deadline gates without explicit human approval and a committed specification change.

---

## 3. Product invariants

Preserve all of the following:

- GPT-5.6 interprets the claim and proposes structured candidates; it does not decide the final verdict.
- Codex materializes code changes; it does not approve its own patch.
- Deterministic code runs scenarios, normalizes evidence, selects the surface, evaluates predicates, measures metrics, and emits status.
- A proof surface contains **approved predicate implementations and their exact probe dependency closure**, not fields alone.
- The hero claim has seven operational obligations (`A01`–`A07`); the fallback has only `A04`.
- Alternative predicates may cover the same obligation, and `coversObligationIds` requires human approval and tests.
- “Minimum” always means the complete lowest-`PrimaryCost` class within the declared obligations, candidate universe, predicate implementations, cost ordering, and synthesis scenarios.
- `TieBreakKey` selects one deterministic representative only after the equal-primary-cost class is preserved; IDs never belong in primary cost.
- Aggregate verdict precedence is `ERROR > FAIL > UNKNOWN > PASS`; `PASS` requires every selected predicate true.
- Judge replay requires no OpenAI API key and no outbound network after dependencies are installed.
- Canonical telemetry, selected proof surface, and exported evidence retain no raw prompts or raw action manifests.
- No real production system or irreversible external action is contacted.
- Recorded model and patch artifacts are visibly labeled recorded; live artifacts are visibly labeled live.
- Final success copy is `TESTABLE UNDER STATED ASSUMPTIONS`, never universal proof.

---

## 4. Canonical workflow and fault families

Reference workflow:

```text
Planner → Approval UI → Executor → Simulated deploy tool
```

Required hero fault families:

```text
FF01 Manifest drift
FF02 Stale-state execution
FF03 Approval replay
FF04 Tool-argument mutation
```

Do not replace semantic faults with display-only flags. Fault injectors may change controlled workflow state but must not write `isViolation`, `faultFamily`, scenario labels, or expected verdict into verifier evidence.

The compliant and violating members of a pair must have matched high-level stages and generic baseline event count/status. Ground truth lives in the experiment control plane only.

---

## 5. Platform and workspace

Reference environment:

```text
Ubuntu 24.04 LTS under WSL2
Repository: /home/gila/code/tekmerion
Node.js: 24.15.0 reference patch
npm: 11.12.1
Browser: pinned Playwright Chromium
```

Requirements:

- execute Git, Node, npm, and tests inside Ubuntu;
- do not move the repository under `/mnt/c`;
- use npm workspaces and the committed lockfile;
- keep TypeScript in strict mode;
- bind the local judge server to `127.0.0.1`;
- no required Docker, database, Collector, Jaeger, Redis, queue, cloud account, or global project package.

If the installed Node 24 patch differs, report it and follow the architecture/NFR version procedure. Do not silently broaden supported platforms.

---

## 6. Architecture boundaries

Expected top-level packages:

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

Boundary rules:

- `packages/domain` must not depend on UI, filesystem mutation, OpenAI, or OpenTelemetry SDK implementation details.
- `packages/compiler` is the only package allowed to import the OpenAI SDK.
- `packages/proof` must not depend on `packages/compiler` or any model client.
- the verifier may read normalized evidence only, never ground truth or scenario partition.
- the selector oracle may use synthesis labels for evaluation but emitted verifier artifacts must not contain labels;
- canonical selection enumerates predicate subsets and derives probe dependency closure; no unused probe is allowed;
- any optimized selector must match the exhaustive oracle exactly.
- UI renders server/domain results; it must not recompute verdicts.
- target telemetry and TEKMERION application logs remain separate.
- circular package dependencies are prohibited.

Prefer pure functions for canonicalization, predicates, selection, normalization, and semantic digest generation.

---

## 7. Data and schema rules

- Treat all model, repository, fixture, JSONL, API, and filesystem data as `unknown` until validated.
- Use versioned Zod schemas for public contracts.
- Keep `ActionManifest`, `ApprovalEnvelope`, `OperationalObligation`, `ClaimSpec`, `ScenarioDefinition`, `TelemetryEvent`, `ProbeDefinition`, `PredicateDefinition`, `PrimaryCostVector`, `TieBreakKey`, `PatchSpec`, `ProofSurface`, `SelectionCertificate`, `VerificationResult`, and `EvidencePackage` consistent with `FORMAL_MODEL.md` and `ARCHITECTURE.md`.
- Use one RFC 8785-compatible canonicalization implementation and golden tests.
- Reject non-finite numbers, invalid Unicode, unsupported types, and ambiguous evidence.
- Use session-scoped HMAC-SHA-256 where specified; never export or commit the session key.
- Keep volatile provenance outside the semantic digest.
- Do not parse human-readable prose to decide machine outcomes.
- Use stable typed error and reason codes.

---

## 8. GPT-5.6 rules

Live model:

```text
gpt-5.6-sol through the OpenAI Responses API
```

The compiler may send only approved categories:

- bounded guarantee;
- schemas;
- allowlisted symbol names and selected code excerpts;
- current telemetry field names;
- synthesis scenario summaries that contain no held-out payload or secret.

Required safeguards:

- trusted instructions outside untrusted repository/log content;
- strict structured output;
- one bounded validation retry;
- supported predicate evaluator allowlist;
- local path/symbol resolution;
- explicit live/recorded provenance;
- no tools, shell authority, patch application, threshold changes, final verdict, or self-approved obligation coverage from model output.

Never send `.env`, keys, full repository archives, held-out payloads, Git secrets, or raw production data.

Replay must load a recorded artifact through the same validator. Never bypass validation because a fixture is committed.

---

## 9. Security and patch rules

Treat repository text, logs, traces, fixtures, and model output as adversarial.

### 9.1 Patching

A model produces data (`PatchSpec`), not executable instructions. The canonical patch workflow is:

```text
PatchSpec → codex-task.md → Codex writes diff → human reviews → tests → commit
```

Allowed canonical patch areas:

```text
packages/workflow/**
packages/telemetry/**
packages/proof/**
fixtures/patches/**
tests/**
```

Narrow UI wiring may be modified when required. Do not modify protected specifications, held-out scenarios, `.git`, `.env*`, `node_modules`, binaries, submodules, or paths outside the repository. Do not change `package-lock.json` unless a human explicitly approves a dependency.

Path policy must reject:

- absolute paths;
- `..` traversal;
- symlink escapes;
- path normalization ambiguity;
- binary or mode-only changes;
- protected files;
- model-controlled command strings.

Never use `eval`, `Function`, arbitrary dynamic import, or shell interpolation from untrusted input.

### 9.2 Git safety

- inspect `git status` and `git diff` before and after meaningful changes;
- do not use `git reset --hard`, `git clean -fdx`, force push, history rewrite, or destructive rollback without explicit human instruction;
- do not discard unrelated user changes;
- one agent writes each worktree at a time;
- use a separate Git worktree for parallel tasks.

### 9.3 Secrets and privacy

- keys come from environment variables only;
- never print, log, commit, fixture, screenshot, or export secrets;
- no raw prompt or raw manifest in telemetry/evidence/export;
- use synthetic canaries and scan all artifacts;
- no external analytics SDK;
- replay must make no outbound request;
- digests are not anonymous, tamper-proof, or authorization proof.

---

## 10. Experimental integrity

Follow `docs/EXPERIMENT.md` exactly.

- committed synthesis and held-out seeds/splits are immutable after surface freeze;
- selector code must not import/read held-out payloads;
- verifier code must not read scenario ID, family, seed, injector, partition, or ground truth;
- baseline leakage tests must cover event count, status, labels, timing, and IDs;
- selection uses the exhaustive predicate-subset oracle and derives exact probe dependency closure;
- operational obligations must be covered by human-approved predicate implementations, not scenario labels;
- `PrimaryCost` and `TieBreakKey` are separate; preserve the complete optimal class before selecting a representative;
- if an optimized selector exists, compare it to the oracle on the canonical and randomized small universes and block release on disagreement;
- held-out failures cannot be patched and still reported as the same held-out experiment;
- representative-local and optimal-class ablation plus behavioral regression are required;
- catalog-exact held-out counts are primary; Wilson intervals, if shown, are descriptive only and cannot drive gates;
- do not replace the deterministic verifier with a classifier.

If the experiment requires raw content, ground truth, post-hoc held-out edits, or hard-coded scenario IDs, stop and report the kill-gate failure.

---

## 11. Implementation order

Follow `PLAN.md`. The critical order is:

1. repository/governance bootstrap;
2. one vertical compliant/manifest-drift slice;
3. all fault families and leakage-free baseline;
4. live/recorded GPT-5.6 compiler boundary;
5. operational-obligation coverage, verdict truth table, exhaustive oracle, and optional verified optimized selector;
6. synthesis/held-out/class-aware-ablation/privacy/behavior experiment;
7. structured PatchSpec and Codex materialized patch;
8. one coherent judge UI;
9. hardening, README, evidence, video, submission.

Do not build visual polish, hosted deployment, programmatic Codex invocation, GitHub Action packaging, or a second guarantee before all critical gates pass.

When a kill gate fails, stop feature work, summarize evidence, and recommend one of:

```text
fix within current scope
activate documented fallback
remove optional feature
declare inconclusive/no-go
```

Do not hide failure behind UI copy or weaker tests.

---

## 12. Coding standards

- TypeScript strict mode; no implicit `any`.
- External data starts as `unknown` and is validated.
- No `// @ts-ignore` in canonicalization, selector, verifier, schemas, or security code.
- Prefer small pure functions and explicit dependency injection for clock, IDs, filesystem, and model client.
- No global randomness or wall-clock reads in deterministic paths.
- Use stable sorting, but apply `TieBreakKey` only after computing the complete equal-`PrimaryCost` class.
- Keep source files focused; split only when it improves auditability.
- Avoid speculative abstractions and generic plugin systems.
- Add no runtime dependency without documenting purpose, license, alternatives, and effect on judge install.
- Use project namespace `tekmerion.*` for custom telemetry; never misuse `otel.*`.
- Escape untrusted text in UI; no raw HTML.
- Errors must include a stable code, safe message, and recovery action.
- Comments should explain invariants and non-obvious tradeoffs, not restate code.

---

## 13. Required commands

Preserve these public commands:

```bash
npm ci
npm run judge
npm run reset
npm run verify
npm run verify:claim
npm run validate
npm run test:unit
npm run test:integration
npm run test:e2e
npm run test:repro
npm run test:verdict-semantics
npm run test:selector:oracle
npm run test:selector:properties
npm run test:selector:optimized-equivalence
npm run test:coverage-annotations
npm run test:equal-cost-class
npm run test:ablation-semantics
npm run test:descriptive-statistics-copy
npm run verify:minimality
npm run verify:held-out-isolation
npm run verify:ground-truth-isolation
npm run test:privacy
npm run scan:secrets
npm run benchmark
npm run build
```

Expected development/experiment commands:

```bash
npm run dev
npm run format
npm run format:check
npm run lint
npm run typecheck
npm run test:coverage
npm run test:security
npm run experiment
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
npm run test:ablation-semantics
npm run test:descriptive-statistics-copy
npm run verify:minimality
npm run verify:held-out-isolation
npm run verify:ground-truth-isolation
npm run patch:prepare
npm run patch:check -- <diff>
```

Commands used by judges or CI must be non-interactive and have documented exit codes. `verify:claim` uses:

```text
0  PASS
10 FAIL
20 UNKNOWN
30 invalid input/schema
40 runtime ERROR
```

Do not make missing `OPENAI_API_KEY` skip tests or turn failure into success.

---

## 14. Validation before reporting completion

For a focused code change, run the smallest relevant tests first, then broaden.

Before checkpoint completion, run all applicable:

```bash
npm run format:check
npm run lint -- --max-warnings=0
npm run typecheck
npm run test:unit
npm run test:integration
```

Before release completion, run:

```bash
npm run validate
npm run test:e2e
npm run test:repro
npm run test:verdict-semantics
npm run test:selector:oracle
npm run test:selector:properties
npm run test:selector:optimized-equivalence
npm run test:coverage-annotations
npm run test:equal-cost-class
npm run test:ablation-semantics
npm run test:descriptive-statistics-copy
npm run verify:minimality
npm run verify:held-out-isolation
npm run verify:ground-truth-isolation
npm run test:privacy
npm run scan:secrets
npm run benchmark
npm run build
npm run verify:claim
```

Report exact commands and results. Do not claim a test passed if it was not run. If a command cannot run, state why and what evidence is missing.

---

## 15. Documentation and evidence duties

Update documentation when behavior, commands, schemas, assumptions, risks, or results change.

After each major checkpoint update:

```text
docs/BUILD_LOG.md
hackathon/BUILD_EVIDENCE.md
```

Record:

- timestamp and commit;
- task;
- concrete Codex contribution;
- GPT-5.6 product artifact;
- human decision;
- commands/results;
- risks and next gate.

Do not rewrite specifications to make failing code appear compliant. A material spec change requires explicit human approval and traceability.

Before submission ensure README contains setup, judge path, supported platform, GPT-5.6 role, Codex collaboration, human decisions, experiment results, privacy/security boundaries, limitations, and pre-existing concept disclosure.

---

## 16. Definition of done for any task

A task is done only when:

- behavior matches the governing requirement;
- relevant tests exist and pass;
- failure/unknown paths are covered;
- no new secret/privacy/path risk is introduced;
- deterministic paths remain model-independent;
- formal coverage, total verdict precedence, exact optimal class, and oracle equivalence remain intact;
- documentation and build evidence are updated when material;
- Git diff is focused and reviewable;
- no unrelated user change is overwritten;
- the next kill gate remains achievable.

For UI work, include a visual/browser check. For security or experiment work, include adversarial/negative tests. For model integration, include schema validation and recorded/live provenance. For patching, include full path-policy and regression validation.

---

## 17. Prohibited claims in code and copy

Do not write or display claims that TEKMERION:

- proves universal correctness;
- verifies human intent or comprehension;
- guarantees authorization legitimacy;
- finds the global minimum evidence;
- detects every future violation;
- makes telemetry tamper-proof or non-repudiable;
- guarantees privacy or anonymity;
- establishes causality from trace parentage alone;
- supports arbitrary repositories or production systems in the MVP.

Allowed formulation:

> TEKMERION found the lowest-primary-cost sufficient proof-surface class within the declared obligations, candidate universe, predicate implementations, cost ordering, and synthesis scenarios; it selected one deterministic representative and validated it on the held-out catalog under stated assumptions.

---

## 18. Final response format for Codex work

At the end of a task, respond with:

```text
Changed:
- files and behavior

Validated:
- exact commands and outcomes

Evidence:
- artifacts/results created

Risks or deviations:
- none, or explicit unresolved items

Next gate:
- checkpoint and recommended next action
```

Keep operational updates concise. Surface failures immediately rather than continuing to build on invalid assumptions.

---

## 19. Primary objective

The repository is successful when a judge can run:

```bash
npm ci
npm run judge
npm run verify:claim
```

and see a coherent, reproducible path from:

```text
operational guarantee
→ compliant and violating worlds
→ insufficient current telemetry
→ GPT-5.6 semantic evidence candidates
→ Codex materialized patch
→ exact minimal-primary-cost surface class
→ deterministic representative
→ held-out validation
→ TESTABLE UNDER STATED ASSUMPTIONS
```

Build that path first. Everything else is optional.
