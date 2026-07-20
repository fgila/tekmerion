# TEKMERION Demo Script

## Status

P2 K2 review outline only. No public demo has been recorded. P1/K1 is committed and P2 has a deterministic synthesis-baseline result; there are no screenshots, model outputs, executable held-out measurements, full-catalog proof-surface selections, patches, or human K2 approval to present.

## P2 K2 review sequence

1. **Pinned runtime** — Activate nvm and show Node.js `24.15.0` / npm `11.12.1`.
2. **P1 regression control** — Run `npm run verify`; show baseline A04/hero `UNKNOWN`, selected compliant A04 `PASS`, selected FF01 A04 `FAIL`, and hero `UNKNOWN`.
3. **Canonical catalog** — Run `npm run experiment:baseline -- --check`; show 12 pairs, 24 executions, and three pairs per FF01-FF04 family.
4. **Semantic violations** — Explain FF01 executor drift, FF02 relevant-state mismatch, FF03 ledger/session/freshness failures, and FF04 adapter-owned tool mutation.
5. **Matched baseline** — Show that each compliant/violating pair has identical five-event generic raw bytes and normalized evidence.
6. **Epistemic result** — Show all 12 pairs as hero `UNKNOWN` / `UNTESTABLE WITH CURRENT EVIDENCE`, never `PASS` from missing evidence.
7. **Non-degeneracy and leakage** — Run the catalog/leakage suites; show that real generic differences remain detectable while every control-label/order counterfactual is inert.
8. **Mandatory controls** — Cite the six compliant controls and the 20-cycle/480-context reproducibility result.
9. **Already testable route** — Show the isolated P1 A04 fixture returns `ALREADY TESTABLE` with no new probe recommendation.
10. **Validation** — Cite 243 unique tests, held-out isolation, privacy, build, audit, scanner, and `npm run validate`.
11. **Stop gate** — State that automated K2 checks pass but human K2 approval is pending; do not begin P3, GPT-5.6, executable held-out work, patch generation, or the full UI.

## Future end-to-end narrative — later stages not yet implemented

1. **Bounded claim** — Introduce the approval-bound execution hero guarantee and its stated assumptions.
2. **Controlled worlds** — Use the validated synthesis catalog without leaking control truth into verifier evidence.
3. **Evidence gap** — Preserve the validated P2 current-evidence insufficiency diagnosis.
4. **Semantic compilation** — Show a clearly labeled live or recorded GPT-5.6 artifact proposing schema-valid claim/evidence candidates.
5. **Reviewed materialization** — Show the structured PatchSpec, Codex-created diff, and human review gate.
6. **Canonical deterministic selection** - Show the complete lowest-`PrimaryCost` class from the later canonical experiment, then the deterministic `TieBreakKey` representative.
7. **Deterministic verification** — Show predicate-level results and aggregate precedence `ERROR > FAIL > UNKNOWN > PASS`.
8. **Bounded conclusion** — Use only `TESTABLE UNDER STATED ASSUMPTIONS` when all applicable gates actually pass.

## Required disclosure in any recording

- Product research and concept development predated implementation.
- Human decisions, Codex contributions, GPT-5.6 artifacts, control-plane truth, and deterministic verifier output are distinct.
- Recorded model artifacts are labeled recorded; live artifacts are labeled live.
- The workflow is local and simulated; no production system or irreversible external action is contacted.
- Canonical telemetry/evidence retain no raw prompts or raw action manifests.
- Minimum means the complete lowest-primary-cost class within the declared bounded universe, not a global minimum.

## Prohibited presentation

Do not imply universal proof, human-intent verification, authorization legitimacy, tamper-proof evidence, guaranteed privacy, arbitrary-repository support, human K2 approval, hero testability, or functionality that has not been implemented and human-reviewed. Never present the toy optimum as canonical or global.
