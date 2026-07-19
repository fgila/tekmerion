# TEKMERION Build Evidence

## Status

This file begins the provenance record at P0. It does not assert that the application, model integration, experiment, tests, judge path, patch workflow, or deterministic verifier exists or passes.

## Responsibility boundaries

| Contributor or subsystem | Responsibility | P0 evidence |
|---|---|---|
| Human | Product identity, hero and fallback guarantees, normative hierarchy, formal semantics, acceptance gates, and approval decisions. | Committed specifications at `spec-v1.1` and corrected `spec-v1.1.1`; explicit P0 task and K0 review gate. |
| Codex | Materialize repository changes requested and reviewed by a human; report exact validation without self-approval. | The uncommitted P0 governance files, ignore policy, and secret scanner in this working tree. |
| GPT-5.6 | Future schema-validated ClaimSpec and semantic probe/predicate candidates, with live or recorded provenance. | None at P0. No runtime model output has been produced or recorded. |
| Deterministic runtime | Future scenario execution, normalization, predicate evaluation, exact selection, cost computation, and final status. | Not implemented at P0. No claim verdict or experiment result exists. |

GPT-5.6 output will not determine `PASS`, `FAIL`, `UNKNOWN`, or `ERROR`. Codex does not approve its own patch. Human review remains required at material gates.

## Human decisions already evidenced

- Use TEKMERION as a Proof Surface Compiler for approval-bound execution.
- Preserve the seven-obligation hero guarantee and the A04-only documented fallback.
- Restore `docs/FORMAL_MODEL.md` between NFR and Experiment in the normative hierarchy.
- Define `CanonicalActionProjection` with exactly `tool`, `resource`, `effect`, and `arguments`.
- Digest that projection at Q04 and independently reconstruct and digest it at Q06.
- Keep state and preconditions in A05 through Q07, Q08, and R06 rather than in the action projection.
- Stop P0 at K0 for human review.

## Specification provenance

| Artifact | Identifier | Meaning |
|---|---|---|
| Original specification commit | `50370ff9999d0243a2453bc77ccd1456fdb7251b` | Frozen pre-implementation specification. |
| Original specification tag | `spec-v1.1` | Preserved pointer to the original specification. |
| Runtime commit | `1a924f545be32985b469c232bfedb01a48af31b9` | Node.js reference-runtime pin. |
| Corrected specification commit | `ce7cfcebf548510cfde9193ea41cb95e886fa08b` | Hierarchy and action-projection contract correction. |
| Corrected specification tag | `spec-v1.1.1` | Annotated tag targeting the corrected specification commit. |

Product research and concept development predated implementation. Implementation had not started before P0. This task runs in the primary Codex implementation thread.

## P0 artifact ledger

| Artifact | Creator | State | Evidence claim |
|---|---|---|---|
| `.gitignore` P0 additions | Codex, under human-approved scope | Uncommitted; awaiting K0 review | Defines local runtime, generated-output, and key-material exclusions without excluding canonical fixtures/results. |
| `README.md` | Codex, under human-approved scope | Uncommitted; awaiting K0 review | Truthful pre-implementation project and environment skeleton. |
| Governance/submission skeletons | Codex, under human-approved scope | Uncommitted; awaiting K0 review | Separate current facts from future work and submission placeholders. |
| `scripts/scan-secrets.mjs` | Codex, under human-approved scope | Uncommitted; awaiting K0 review | Dependency-free deterministic scanner for working-tree and Git-history fixed patterns. |

## Validation evidence

- Baseline: clean synchronized `main` at `ce7cfcebf548510cfde9193ea41cb95e886fa08b`; `spec-v1.1` and `spec-v1.1.1` peeled to their expected commits.
- Runtime: explicit nvm activation selected Node.js `v24.15.0` and npm `11.12.1`; the documented non-login system-runtime nuance was reproduced.
- Scope: status listed only the approved P0 paths; the governing-document diff was empty.
- Ignore policy: all required local-output/key probes were ignored, while canonical fixture/result probes and `.env.example` were not ignored.
- Secret scan: 20 working-tree files and 3 commits scanned; zero findings.
- Scanner failure-path evidence: isolated synthetic tests returned nonzero, covered working-tree/history/ignored files and a newline-bearing filename, and emitted no matched value or surrounding source.
- No screenshot, test result, measurement, model artifact, PatchSpec, claim result, or Session ID is recorded at P0. K0 human approval remains pending.

## Next gate

K0 requires human review of the complete uncommitted P0 diff and its validation output. P1 must not start before explicit approval.
