# TEKMERION — The Proof Surface Compiler

TEKMERION is an OpenAI Build Week Developer Tools project. It accepts a bounded operational guarantee and a controlled runnable workflow, determines whether current telemetry can evaluate that guarantee, and is designed to materialize the scenario-minimal semantic evidence needed to make the guarantee testable under stated assumptions.

The MVP wedge is approval-bound execution for a simulated agentic deployment workflow:

```text
Planner → Approval UI → Executor → Simulated deploy tool
```

Hero guarantee:

> Every irreversible execution must match the action and claim-relevant state approved by the user, using a fresh and non-replayable approval.

Documented fallback guarantee, available only through its kill gate:

> The executed action manifest must match the approved action manifest.

## Current status

P0/K0, P1/K1, and P2/K2 are human-approved, committed, and pushed. P3B now adds one human-reviewed GPT-5.6 claim artifact for deterministic no-key replay:

- GPT-5.6 proposed semantic evidence candidates for A01-A07, code-symbol mappings, rejected raw-content alternatives, and declarative patch intent;
- deterministic policy initially quarantined the structurally meaningful proposal because the negative phrase “excludes raw prompts” was misclassified as an affirmative raw-content design;
- human review identified that single explanatory-language false positive and approved the proposal for unchanged revalidation;
- the field-aware policy now recognizes `exclude`, `excludes`, `excluded`, and `excluding` only when negative language precedes the prohibited raw-content phrase; affirmative and ambiguous wording remains rejected;
- `fixtures/model/claim-compiler-reviewed.json` is labeled `recorded-reviewed` / `human-reviewed`, preserves the approved proposal semantics and live response provenance, and is revalidated through the same deterministic assembly and output validator;
- recorded replay requires no `OPENAI_API_KEY`, performs no network call, and gives no model output authority over paths, predicate coverage, cost, selection, or runtime verdicts.

P3B does not include a selected A01-A07 proof surface, held-out evaluation, canonical full-hero minimality, patch application, or a claim that the hero guarantee is testable. The fully validated slice remains A04 only.

## Governing documents

Read these project documents in precedence order:

1. `docs/PRODUCT_BRIEF.md`
2. `docs/PRD.md`
3. `docs/NFR.md`
4. `docs/FORMAL_MODEL.md`
5. `docs/EXPERIMENT.md`
6. `docs/THREAT_MODEL.md`
7. `docs/ARCHITECTURE.md`
8. `PLAN.md`
9. `AGENTS.md`

Current specification tags:

- `spec-v1.1` identifies the original frozen pre-implementation specification.
- `spec-v1.1.1` identifies the human-approved hierarchy and canonical-action-projection correction.

## Supported environment

The reference environment is Ubuntu 24.04 LTS under WSL2 with Node.js `24.15.0` and npm `11.12.1`. Keep the repository in the Linux filesystem at `/home/gila/code/tekmerion`.

Activate nvm explicitly before every project command:

```bash
cd /home/gila/code/tekmerion
source "$HOME/.nvm/nvm.sh"
nvm use --silent 24.15.0
node --version
npm --version
```

A plain non-login WSL invocation may resolve to the system Node.js `18.19.1` and npm `9.2.0`. That system installation is not the project runtime. Do not replace it or modify global shell configuration for TEKMERION.

## Install and replay the P1 vertical slice

No OpenAI API key, cloud account, database, Docker service, or Collector is needed.

```bash
npm ci
npm run reset
npm run verify
```

The verified output is:

```text
P1 fixtures: verified
Baseline A04: UNKNOWN
Selected compliant R05/A04: TRUE/PASS
Selected FF01 R05/A04: FALSE/FAIL
Hero compliant/FF01: UNKNOWN/UNKNOWN
Toy oracle: 8 subsets, 2 equal-cost optima.
```

The default `npm run verify:claim` checks the hero in neutral slot `selected-1` and exits `20` (`UNKNOWN`). The verifier never reads a compliant/FF01 label: the P1 fixture producer places the two normalized traces in neutral slots `selected-1` and `selected-2`. Case-specific A04 checks use the public exit contract: baseline `20`, `selected-1` `0` (`PASS`), and `selected-2` `10` (`FAIL`). Invalid CLI input exits `30`; runtime/integrity errors exit `40`.

Useful checkpoint commands:

```bash
npm run runtime:check
npm run test:semantic-baseline
npm run test:verdict-semantics
npm run test:selector:oracle
npm run test:equal-cost-class
npm run test:coverage-annotations
npm run test:privacy
npm run verify:ground-truth-isolation
npm run test:repro
npm run p1:vertical-slice -- --check
npm run test:verify-claim-contract
npm run scan:secrets
npm run build
npm run validate
```

## Run the P2 synthesis baseline

Normal validation is read/check-only:

```bash
npm run experiment:baseline -- --check
npm run test:scenario-catalog
npm run test:baseline-leakage
npm run verify:held-out-isolation
```

`experiment:baseline` accepts exactly one mode. `--check` reruns all 12 pairs and fails on semantic fixture drift. `--write` is reserved for an explicitly reviewed fixture update:

```bash
npm run experiment:baseline -- --write
```

The underlying runner exits `0` on success and `2` for invalid arguments or an operational failure; npm reports any nonzero runner status as command failure. Both modes are non-interactive and require no API key or outbound service. Successful output includes:

```text
Synthesis pairs: 12; executions: 24; families: 3/3/3/3
Canonical baseline status: UNTESTABLE WITH CURRENT EVIDENCE
Existing-evidence control: ALREADY TESTABLE
```

The tracked report contains only neutral pair ordinals and public baseline status. Detailed scenario identity and independently computed truth remain in ignored `.tekmerion/control/` state and never reach normalization or proof assessment.

## Use the P3B reviewed claim compiler

The recorded compiler path is deterministic, local, and needs no `OPENAI_API_KEY`:

```bash
npm run compiler:index
npm run compiler:validate
npm run test:compiler
npm run compiler:recorded
```

`compiler:index` resolves the fixed allowlisted symbols. `compiler:validate` rebuilds and digests the minimized input manifest without invoking a model. `compiler:recorded` loads `fixtures/model/claim-compiler-reviewed.json`, reassembles the output from canonical registries and the symbol index, validates the semantic digest and provenance, and performs zero outbound requests.

Recorded mode is labeled `recorded-reviewed` / `human-reviewed`; it cannot load the quarantined `live-rejected` schema and never reads `.tekmerion` runtime state.

The human-review promotion command is retained for auditability and accepts only the exact approved quarantine identity:

```bash
npm run compiler:promote-reviewed
```

The promotion command is not part of judge replay, and a clean checkout does not need the ignored source quarantine. Live mode remains a separate human-authorized development path and is never invoked by replay.

## Run the no-key judge replay

```bash
npm run judge
```

Open [http://127.0.0.1:3000/](http://127.0.0.1:3000/), then stop the server with Ctrl+C. The command validates committed fixtures and builds first, removes `OPENAI_API_KEY` from the server environment, and binds only to `127.0.0.1`. It makes no model or external network request.

For a non-interactive end-to-end check:

```bash
env -u OPENAI_API_KEY npm run judge:check
```

The page shows the bounded claim, matched baseline blindness, reviewed GPT-5.6 artifact, exact historical human-reviewed Codex patch for A04, deterministic verdicts, 12-pair synthesis catalog, assumptions, and limits. The patch is checksum-verified replay evidence and is never applied.

The outcomes are baseline A04 `UNKNOWN`, selected compliant A04 `PASS`, selected FF01 A04 `FAIL`, and full hero `UNKNOWN`. The replay does not claim a selected A01-A07 surface, held-out validation, full-hero minimality, ablation, an `EvidencePackage`, or `TESTABLE UNDER STATED ASSUMPTIONS` for the hero.

See `hackathon/JUDGE_GUIDE.md` and `hackathon/DEMO_SCRIPT.md`.

## Baseline and selected evidence boundaries

The matched pair keeps the same request, seed, virtual schedule, stages, generic status, event count, identifiers, and non-evidence telemetry semantics. FF01 changes only the effective deployment version after approval.

Baseline telemetry contains exactly these semantic attributes:

```text
tekmerion.workflow.stage
tekmerion.approval.received
tekmerion.executor.called
tekmerion.executor.status
```

Baseline evidence contains no Q04/Q06 values, so compliant and FF01 traces normalize identically and A04 remains `UNKNOWN`. The separate control-plane difference is never available to telemetry normalization or proof assessment.

The selected profile adds only the boundary-specific Q04 or Q06 digest plus fixed algorithm, algorithm-version, projection-schema-version, and canonicalization-version metadata. Q04 is built from the approved manifest at approval. Q06 is independently reconstructed from effective invocation values at the actual tool boundary; it does not reuse Q04 bytes, digest, or object identity.

Both digests use one ephemeral session context and independent HMAC/canonicalization calls. Selected evidence retains no raw projection, raw manifest, prompt, session key, scenario/fault label, seed, injector, partition, ground truth, or expected verdict. Emission rejects malformed digest or metadata values before persistence. The normalizer removes identifiers and timestamps; generated local state under `.tekmerion/` remains ignored by Git and included in secret scanning.

The producer writes a strict `tekmerion.p1-verification-input/1.0` artifact containing only two baseline and two selected normalized traces. The public verifier reads that artifact through a no-symlink, duplicate-key-aware, fatal-UTF-8 path and independently recomputes baseline, R05, A04, and hero results. It does not import P1B workflow code or receive raw actions, fault labels, scenario identity, or control-plane truth.

R05 returns `TRUE`/A04 `PASS` when Q04 equals Q06 and `FALSE`/A04 `FAIL` when FF01 changes the invoked projection. Missing or genuinely ambiguous required evidence is `UNKNOWN`; malformed present evidence, impossible temporal ordering, schema/version/canonicalization mismatch, HMAC failure, profile-integrity failure, and evaluator failure are `ERROR`. Valid compliant and FF01 selected runs keep the hero `UNKNOWN` because coverage is incomplete; an integrity failure elevates the affected hero result to `ERROR`. No model output decides any verdict.

P2 uses a separate baseline-only normalizer and analyzer. All twelve matched pairs retain identical generic raw baseline bytes and identical normalized representations, while the control plane derives distinct violating truth from actual action, state, ledger, session, workflow, and virtual-time objects. Generic evidence remains non-degenerate: changes to event count, status, stage name/order, topology, or relative timing remain observable. The baseline analyzer rejects a distinguishable or incomplete pair instead of calling it untestable.

P2 performs ephemeral approval/tool boundary digests only to audit context freshness and boundary reconstruction. It never emits those digests, context identifiers, action projections, raw state, ledger details, or control labels into baseline telemetry, normalized evidence, or the public report. No Q04/Q06 evidence is used to decide any canonical P2 pair.

## Dependencies and provenance

All direct dependency versions are exact. Purposes, licenses, alternatives, install effects, excluded packages, and the current production-audit exception are recorded in `docs/DEPENDENCIES.md`.
The moderate transitive PostCSS advisory remains accepted temporarily through the P2 K2 candidate, with no high or critical production advisory present. The `@emnapi/runtime@1.11.2` optional-tree extraneous report reproduces after clean `npm ci` and remains documented rather than hidden by an unsafe override.

Human contributors own product direction, specifications, obligation coverage, acceptance decisions, and review gates. Codex materializes requested changes but does not approve its own work. The judge labels the P3B GPT-5.6 artifact as recorded/reviewed and the historical P1 patch as Codex-materialized/human-reviewed; deterministic code alone emits verdicts.

Product research and concept development predated implementation. Implementation began only after the governing specification was frozen and corrected.

## Limits

P1B makes A04 decidable only for its selected-evidence pair and validates exact selection mechanics only in a declared toy universe. P2 shows that generic baseline evidence cannot distinguish the 12 canonical synthesis pairs for the intended missing-claim-evidence reason; it does not make the hero testable. The toy optimum is not the canonical proof surface, a held-out result, an `EvidencePackage`, a global minimum, or evidence that the hero guarantee is testable. No production system or irreversible external action is contacted.

Local state and fixed fixture check/write paths assume one writer. They reject pre-existing traversal, symlinks, and unsupported entries, but they are not a defense against a concurrent same-user process racing validation and access.

TEKMERION does not claim universal correctness, human-intent verification, authorization legitimacy, global minimality, complete future violation detection, guaranteed privacy, non-repudiation, or production readiness. The strongest allowed future success statement remains:

```text
TESTABLE UNDER STATED ASSUMPTIONS
```
