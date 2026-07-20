# TEKMERION Devpost Draft

## Draft status

Submission skeleton updated through the uncommitted P2 K2 candidate. The committed P1 toy-universe result and P2 synthesis-baseline result exist; final copy, URLs, screenshots, video, GPT-5.6 artifacts, executable held-out measurements, full-catalog proof-surface selections, patches, and release approval do not exist and are intentionally omitted.

## Project name

TEKMERION — The Proof Surface Compiler

## Track

OpenAI Build Week 2026 — Developer Tools

## Concept

TEKMERION is designed to compile a bounded operational guarantee into the semantic proof surface needed to make that guarantee testable under stated assumptions. The MVP focuses on approval-bound execution in a local simulated deployment workflow.

Hero guarantee:

> Every irreversible execution must match the action and claim-relevant state approved by the user, using a fresh and non-replayable approval.

The documented fallback, available only through its kill gate, is:

> The executed action manifest must match the approved action manifest.

## Intended workflow

```text
operational guarantee
→ compliant and violating controlled worlds
→ current-evidence sufficiency diagnosis
→ GPT-5.6 semantic evidence candidates
→ Codex-materialized, human-reviewed patch
→ exact deterministic proof-surface selection
→ deterministic verification and held-out validation
→ TESTABLE UNDER STATED ASSUMPTIONS
```

The human-approved P1 baseline/A04/toy-oracle slice is committed. The deterministic 12-pair P2 synthesis baseline is an uncommitted K2 candidate. GPT-5.6, full-catalog proof-surface selection, executable held-out work, patch generation, and UI stages remain specification targets, not completion claims.

## OpenAI and Codex roles

- GPT-5.6 is planned to interpret the bounded claim and propose structured candidates through a constrained schema. It will never determine final verdicts. No GPT-5.6 artifact exists in P1 or P2.
- Codex materialized the human-scoped P0/P1 changes and current uncommitted P2 candidate. It does not approve its own output.
- Deterministic code runs the controlled workflows, computes isolated semantic truth, exports/normalizes allowlisted telemetry, evaluates P1 R05/verdicts/toy selection, and assesses P2 baseline sufficiency.

## Committed P1 result and uncommitted P2 K2 candidate

The compliant and FF01 worlds remain matched in request, seed, virtual schedule, stages, identifiers, five-event count, generic status, and non-evidence telemetry semantics. Baseline normalization remains identical.

| Profile/world      | A04                  | Hero      |
| ------------------ | -------------------- | --------- |
| Baseline compliant | `UNKNOWN`            | `UNKNOWN` |
| Baseline FF01      | `UNKNOWN`            | `UNKNOWN` |
| Selected compliant | `PASS` (`R05=TRUE`)  | `UNKNOWN` |
| Selected FF01      | `FAIL` (`R05=FALSE`) | `UNKNOWN` |

The hero stays `UNKNOWN` because A01-A03 and A05-A07 are uncovered. The exact toy oracle considers eight subsets, finds six sufficient surfaces and two equal-primary-cost optima, and selects representative `TR01` / `TQ01` after preserving the class.

A separate producer persists a strict versioned input containing only neutral normalized-trace tuples. The public verifier safely loads that input and independently recomputes outcomes without workflow, fault-family, scenario, or control-plane access.

P1/K1 was human-approved, committed, and pushed. Its selection result remains toy-only, not held-out evidence, canonical/global minimality, or hero testability.

P2 adds the exact 12 synthesis pairs: 12 compliant and 12 violating executions, with three pairs for each of FF01 manifest drift, FF02 stale relevant state, FF03 replay/freshness, and FF04 tool-boundary mutation. Ground truth derives from runtime action, state, approval-ledger, identity, and virtual-time objects rather than labels or expected results.

Every P2 pair retains identical five-event generic raw baseline bytes and normalized evidence. All twelve return hero `UNKNOWN` and `UNTESTABLE WITH CURRENT EVIDENCE` because A01-A07 claim-specific evidence is absent. A separate P1 selected-evidence control returns `ALREADY TESTABLE` for A04 and recommends no new probes.

The five non-overlapping suites pass 243 unique tests across 46 files, including normalizer non-degeneracy, all six mandatory compliant controls, control-label/order counterfactuals, held-out isolation, privacy, fixture drift, CLI exit contracts, 20-cycle reproducibility, and every P1 regression. Automated K2 checks pass, but human K2 approval remains pending.

## Provenance disclosure

Product research and concept development predated implementation. The original specification is preserved at `spec-v1.1`; the human-approved hierarchy/action-projection correction is preserved at `spec-v1.1.1`. Implementation began only after those specifications were frozen. This is the primary Codex implementation thread.

## Safety and privacy position

The workflow is bounded to synthetic local data and a simulated tool and contacts no production infrastructure. Baseline evidence retains no action-projection digests. Beyond baseline generic telemetry, the P1 selected profile adds only session-scoped HMAC digests and fixed algorithm/schema/canonicalization metadata as claim-specific action evidence, never raw projections, manifests, prompts, keys, scenario labels, or ground truth. P2 boundary digests are ephemeral audits and are not emitted into its baseline evidence or public report. Generated files remain local under `.tekmerion/`. Digests do not establish anonymity, authorization, attestation, or non-repudiation.

## Current limitations

- Explicit human K2 review is pending; P2 remains uncommitted and P3 has not started.
- The exact P1 selection result is toy-only; full-catalog surface selection, executable held-out validation, ablation, and an `EvidencePackage` are absent.
- GPT-5.6 live/recorded paths and patch generation are absent.
- The full product UI is absent; only the health shell exists.
- The production audit has two temporarily accepted moderate PostCSS findings and zero high/critical findings.
- The reproducible `@emnapi/runtime@1.11.2` optional-tree extraneous anomaly remains documented.

## Submission assets

- Repository URL: to be confirmed before submission.
- Judge instructions: P2 K2-candidate review path in `hackathon/JUDGE_GUIDE.md`; final guide pending.
- Demo video: not recorded.
- Screenshots: not captured.
- Session ID: not recorded.
