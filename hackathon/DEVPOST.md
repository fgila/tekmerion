# TEKMERION Devpost Draft

## Draft status

Pre-implementation submission skeleton. Final submission copy, URLs, screenshots, video, runtime results, model artifacts, experiment measurements, and validation evidence do not exist at P0 and are intentionally omitted.

## Project name

TEKMERION — The Proof Surface Compiler

## Track

OpenAI Build Week 2026 — Developer Tools

## Concept

TEKMERION is intended to compile a bounded operational guarantee into the semantic proof surface needed to make that guarantee testable under stated assumptions. The MVP focuses on approval-bound execution in a local simulated deployment workflow.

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

This workflow is a specification target, not a P0 completion claim.

## Planned use of OpenAI and Codex

- GPT-5.6 is planned to interpret the bounded claim and propose structured candidates through a constrained schema. It will not determine final verdicts.
- Codex is used to materialize human-scoped repository changes and later a reviewed instrumentation patch. It does not approve its own output.
- Deterministic code is planned to execute scenarios, normalize evidence, select surfaces, evaluate predicates, and emit status.

No GPT-5.6 runtime artifact or product implementation exists at P0.

## Provenance disclosure

Product research and concept development predated implementation. The original specification is preserved at `spec-v1.1`; the human-approved hierarchy/action-projection correction is preserved at `spec-v1.1.1`. Implementation had not started before P0, and this is the primary Codex implementation thread.

## Safety and privacy position

The MVP is bounded to synthetic local data and a simulated tool. It must not contact production infrastructure. Canonical telemetry and evidence retain no raw prompts or raw action manifests. Digests do not establish anonymity, authorization, attestation, or non-repudiation.

## Results

Not available at P0. Do not add results until the corresponding deterministic commands and human review gates have actually completed.

## Submission assets

- Repository URL: to be confirmed before submission.
- Judge instructions: future completed version of `hackathon/JUDGE_GUIDE.md`.
- Demo video: not recorded.
- Screenshots: not captured.
- Session ID: not recorded.
