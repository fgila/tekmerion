# TEKMERION Demo Script

## Status

P1A review outline only. No public demo has been recorded. There are no screenshots, model outputs, held-out measurements, proof-surface selections, patches, or K1 results to present.

## P1A review sequence

1. **Bounded slice** — State that P1A covers one local compliant/FF01 pair and baseline sufficiency only.
2. **Pinned runtime** — Activate nvm and show Node.js `24.15.0` / npm `11.12.1`.
3. **Deterministic replay** — Run `npm run reset` and `npm run verify`.
4. **Matched worlds** — Explain that request, seed, virtual schedule, stages, identifiers, five-event count, and generic success status match.
5. **Controlled difference** — Show only the isolated control summary: first action equivalent, second action not equivalent after FF01 version drift. Do not expose a raw manifest.
6. **Evidence gap** — Show that normalized baseline telemetry is identical and contains only the four approved baseline semantic keys.
7. **Deterministic result** — Show A04 `UNKNOWN`, hero `UNKNOWN`, and `UNTESTABLE WITH CURRENT EVIDENCE`; do not present this as success on the hero guarantee.
8. **Validation** — Run or cite `npm run validate`, including privacy/isolation and 20-cycle replay coverage.
9. **Health shell** — If useful for architecture review, show the localhost-only health page and label it explicitly as not the product UI.
10. **Stop gate** — State that Q04/Q06 evidence, R05, GPT-5.6, selection, held-out evaluation, patching, and K1 have not started.

## Future narrative — not yet implemented

1. **Bounded claim** — Introduce the approval-bound execution hero guarantee and its stated assumptions.
2. **Controlled worlds** — Extend to the specified matched fault-family catalogs without leaking ground truth into verifier evidence.
3. **Evidence gap** — Preserve the validated P1A current-evidence insufficiency diagnosis.
4. **Semantic compilation** — Show a clearly labeled live or recorded GPT-5.6 artifact proposing schema-valid claim/evidence candidates.
5. **Reviewed materialization** — Show the structured PatchSpec, Codex-created diff, and human review gate.
6. **Deterministic selection** — Show the complete lowest-`PrimaryCost` class, then the deterministic `TieBreakKey` representative.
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

Do not imply universal proof, human-intent verification, authorization legitimacy, tamper-proof evidence, guaranteed privacy, arbitrary-repository support, K1 completion, or functionality that has not been implemented and human-reviewed.
