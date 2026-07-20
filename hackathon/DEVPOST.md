# TEKMERION Devpost Draft

## Draft status

Submission skeleton updated through the uncommitted P1B K1 candidate. A toy-universe proof-surface result exists; final copy, URLs, screenshots, video, GPT-5.6 artifacts, canonical/full-experiment measurements, held-out results, and release approval do not exist and are intentionally omitted.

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

The committed P1A baseline and scoped deterministic P1B A04/toy-oracle slice are implemented. GPT-5.6 and the later canonical experiment, patch, and UI stages remain specification targets, not completion claims.

## OpenAI and Codex roles

- GPT-5.6 is planned to interpret the bounded claim and propose structured candidates through a constrained schema. It will never determine final verdicts. No GPT-5.6 artifact exists in P1A or P1B.
- Codex materialized the human-scoped P0/P1A changes and current uncommitted P1B candidate. It does not approve its own output.
- Deterministic code runs the controlled pair, exports/normalizes baseline and selected telemetry, evaluates R05, applies total verdict semantics, and runs the exact bounded toy oracle.

## P1A baseline and P1B K1-candidate result

The compliant and FF01 worlds remain matched in request, seed, virtual schedule, stages, identifiers, five-event count, generic status, and non-evidence telemetry semantics. Baseline normalization remains identical.

| Profile/world      | A04                  | Hero      |
| ------------------ | -------------------- | --------- |
| Baseline compliant | `UNKNOWN`            | `UNKNOWN` |
| Baseline FF01      | `UNKNOWN`            | `UNKNOWN` |
| Selected compliant | `PASS` (`R05=TRUE`)  | `UNKNOWN` |
| Selected FF01      | `FAIL` (`R05=FALSE`) | `UNKNOWN` |

The hero stays `UNKNOWN` because A01-A03 and A05-A07 are uncovered. The exact toy oracle considers eight subsets, finds six sufficient surfaces and two equal-primary-cost optima, and selects representative `TR01` / `TQ01` after preserving the class.

A separate producer persists a strict versioned input containing only neutral normalized-trace tuples. The public verifier safely loads that input and independently recomputes outcomes without workflow, fault-family, scenario, or control-plane access.

The five non-overlapping suites pass 189 unique tests, including normalizer non-degeneracy, complete verdict precedence, selector closure/equal-cost behavior, counterfactual isolation, persisted-input safety, block-before-emission privacy, and reproducibility. Automated K1 checks pass, but human K1 approval remains pending. This is not held-out evidence, canonical/global minimality, or hero testability.

## Provenance disclosure

Product research and concept development predated implementation. The original specification is preserved at `spec-v1.1`; the human-approved hierarchy/action-projection correction is preserved at `spec-v1.1.1`. Implementation began only after those specifications were frozen. This is the primary Codex implementation thread.

## Safety and privacy position

The workflow is bounded to synthetic local data and a simulated tool and contacts no production infrastructure. Baseline evidence retains no action-projection digests. Beyond baseline generic telemetry, the selected profile adds only session-scoped HMAC digests and fixed algorithm/schema/canonicalization metadata as claim-specific action evidence, never raw projections, manifests, prompts, keys, scenario labels, or ground truth. Generated files remain local under `.tekmerion/`. Digests do not establish anonymity, authorization, attestation, or non-repudiation.

## Current limitations

- Explicit human K1 review is pending; P1B remains uncommitted.
- The exact selection result is toy-only; canonical synthesis/held-out selection, ablation, and an `EvidencePackage` are absent.
- GPT-5.6 live/recorded paths are absent.
- FF02-FF04, P2 patching, and the full product UI are absent.
- The production audit has two temporarily accepted moderate PostCSS findings and zero high/critical findings.
- The reproducible `@emnapi/runtime@1.11.2` optional-tree extraneous anomaly remains documented.

## Submission assets

- Repository URL: to be confirmed before submission.
- Judge instructions: P1B K1-candidate review path in `hackathon/JUDGE_GUIDE.md`; final guide pending.
- Demo video: not recorded.
- Screenshots: not captured.
- Session ID: not recorded.
