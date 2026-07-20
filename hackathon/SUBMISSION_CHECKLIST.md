# TEKMERION Submission Checklist

Unchecked items are pending. This checklist must not be used as evidence that an unrun command or unfinished artifact exists.

## P0 repository and governance

- [x] Repository is located at `/home/gila/code/tekmerion`.
- [x] Original specification commit `50370ff` is preserved by `spec-v1.1`.
- [x] Runtime pin commit `1a924f5` is present.
- [x] Corrected specification commit `ce7cfce` is preserved by `spec-v1.1.1`.
- [x] Human hierarchy and `CanonicalActionProjection` decisions are recorded.
- [x] Pre-existing product research and concept development are disclosed.
- [x] Scanner traversal remediation and its isolated contract suite passed.
- [x] Human reviewed and approved K0.
- [x] Approved P0 files are committed in the atomic P0 checkpoint.
- [x] P0 was complete before P1A began.

## Environment and dependency baseline

- [x] Reference platform is Ubuntu 24.04 LTS under WSL2.
- [x] Node.js `24.15.0` and npm `11.12.1` are enforced through explicit nvm activation and runtime checks.
- [x] Exact workspace dependency versions and lockfile integrity data exist.
- [x] `npm ci` was rerun successfully on the P1A lockfile.
- [x] Direct dependency purposes and licenses are inventoried.
- [x] Production audit has zero high/critical findings.
- [x] The moderate PostCSS advisory remains accepted temporarily through the P1B K1 candidate.
- [ ] Human reviews the transitive-license inventory before release.

## P1A deterministic baseline — human-approved closure

- [x] One compliant and one matched FF01 manifest-drift execution run in memory.
- [x] Pair members share request, seed, virtual schedule, stages, event count, success status, and baseline telemetry.
- [x] OpenTelemetry emits one root topology and five local baseline JSONL stage records per run.
- [x] Baseline schema permits only the four approved semantic attribute names and fixed stage contracts.
- [x] Telemetry ingestion rejects invalid UTF-8, invalid Unicode, duplicate JSON keys, ambiguous or unsafe paths, symlinks, and unsupported entry types before opening them.
- [x] Normalization enforces exact rules and diagnostics, rejects inconsistent completeness, removes identifiers/timestamps, and is locale-independent.
- [x] Control-plane divergence is isolated from telemetry, normalization, and proof assessment.
- [x] A04 deterministically returns `UNKNOWN`; the hero returns `UNKNOWN`; product status is `UNTESTABLE WITH CURRENT EVIDENCE`.
- [x] All 78 unit, integration, privacy, isolation, semantic-baseline, and replay tests pass.
- [x] Normalizer non-degeneracy and counterfactual ground-truth-isolation suites pass.
- [x] The exact prospective-commit Git tree passes clean-room installation, validation, verification, build, dependency listing, and secret scanning.
- [x] Next.js health shell builds with telemetry disabled; npm run judge builds before starting a localhost-only server.
- [x] Secret scan reports zero findings.
- [x] Human technically reviews and approves the P1A logic and tests.

## P1B K1 candidate - awaiting human review

- [x] Human explicitly authorized the scoped P1B implementation.
- [x] Matched baseline compliant/FF01 traces remain identical; A04 and hero remain `UNKNOWN`.
- [x] Q04 and independently reconstructed Q06 retain only session-scoped digest evidence and fixed metadata.
- [x] Selected compliant produces R05 `TRUE` / A04 `PASS`; selected FF01 produces R05 `FALSE` / A04 `FAIL`.
- [x] Hero remains `UNKNOWN` in both selected worlds because A01-A03 and A05-A07 are uncovered.
- [x] Verdict precedence covers all 16 truth-presence combinations and their permutations.
- [x] Exact toy oracle considers eight subsets, finds six sufficient surfaces and two equal-cost optima, then selects `TR01` / `TQ01`.
- [x] Fixtures require explicit `--write`; normal validation uses `--check`.
- [x] A separate producer writes a strict normalized-only verifier input; the public verifier safely reads it under neutral case names and has no workflow/control-plane import.
- [x] Malformed present evidence, impossible ordering, schema-invalid action mutations, runtime failures, and evaluator failures preserve `ERROR` precedence.
- [x] Privacy, ground-truth isolation, reproducibility, build, audit, secret scan, and full validation pass.
- [x] Five non-overlapping suites contain 189 unique passing tests.
- [ ] Human reviews and approves K1.
- [ ] P1B is committed as an atomic checkpoint.

## Later phases - not started

- [ ] FF02-FF04 scenario and leakage gates pass.
- [ ] Live and recorded GPT-5.6 paths are validated and labeled.
- [ ] Canonical synthesis, held-out, ablation, privacy, behavior, and performance gates pass.
- [ ] PatchSpec/Codex/human-review path passes.
- [ ] Full judge UI and no-key replay pass.
- [ ] Full release command set passes.
- [ ] Final limitations and assumptions are documented.

## Submission assets — future

- [ ] Final README is complete.
- [ ] Judge guide reflects the complete implemented path.
- [ ] Demo script matches observed behavior.
- [ ] Video is recorded, reviewed, uploaded, and accessible.
- [ ] Screenshots are captured from the validated build.
- [ ] Devpost copy contains only verified claims.
- [ ] Repository and judge access work for a non-owner.
- [ ] Required primary Codex Session ID is captured through the approved submission workflow.
- [ ] Official rules, deadline, rights, and availability are rechecked.

## Final authorization

- [x] Human technically approved P1A before its commit.
- [x] Human separately authorized P1B.
- [ ] Human approves K1.
- [ ] Human approves the release commit and submission.
