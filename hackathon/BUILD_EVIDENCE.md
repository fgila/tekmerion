# TEKMERION Build Evidence

## Status

P0 is committed and K0 was human-approved. P1A logic and tests have human technical approval, its 78 tests pass, and its exact prospective-commit clean-room validation passes. A04 and the hero claim remain `UNKNOWN`; P1B has not started. K1, proof-surface instrumentation, the experiment, model integration, patching, and the complete judge UI are not claimed.

## Responsibility boundaries

| Contributor or subsystem | Responsibility | Current evidence |
|---|---|---|
| Human | Product identity, hero/fallback guarantees, normative hierarchy, formal semantics, acceptance gates, dependency exceptions, and approval decisions. | Frozen specification tags; approved P0/K0; P1A logic and tests technically approved; P1B not authorized. |
| Codex | Materialize requested repository changes, add deterministic/adversarial validation, and report results without self-approval. | Prospective P1A commit, tests, documentation, and exact-tree validation. |
| GPT-5.6 | Future schema-validated claim and semantic evidence candidates, with live or recorded provenance. | None. P1A makes no model call and contains no recorded model artifact. |
| Deterministic runtime | Run the bounded workflow, emit/normalize baseline telemetry, assess evidence sufficiency, and preserve isolation. | P1A pair execution, local telemetry, strict normalization, isolated control comparison, and `UNKNOWN` baseline assessment. |

No model output determines `PASS`, `FAIL`, `UNKNOWN`, or `ERROR`. Codex does not approve its own changes. The P1A result is produced by deterministic code and has received human technical review.

## Human decisions evidenced

- Use TEKMERION as a Proof Surface Compiler for approval-bound execution.
- Preserve the seven-obligation hero guarantee and the A04-only documented fallback.
- Place `docs/FORMAL_MODEL.md` between NFR and Experiment in the normative hierarchy.
- Define `CanonicalActionProjection` with exactly `tool`, `resource`, `effect`, and `arguments`.
- Reserve Q04 for the approval boundary and Q06 for independent reconstruction at the actual tool boundary.
- Keep state and preconditions outside the action projection.
- Complete P0/K0 before implementation.
- Implement P1A baseline only, then stop before Q04/Q06 proof-surface instrumentation for explicit human review.

## Specification and checkpoint provenance

| Artifact | Identifier | Meaning |
|---|---|---|
| Original specification commit/tag | `50370ff9999d0243a2453bc77ccd1456fdb7251b` / `spec-v1.1` | Frozen original pre-implementation specification. |
| Runtime commit | `1a924f545be32985b469c232bfedb01a48af31b9` | Node.js reference-runtime pin. |
| Corrected specification commit/tag | `ce7cfcebf548510cfde9193ea41cb95e886fa08b` / `spec-v1.1.1` | Human-approved hierarchy/action-projection correction. |
| P1A baseline | `fa48f5d820727e78d22af12d9db291c81d3a1479` | Committed P0 checkpoint from which the current uncommitted P1A diff starts. |

Product research and concept development predated implementation. No Session ID is recorded in this evidence file.

## P1A artifact ledger

| Artifact | Creator | State | Evidence claim |
|---|---|---|---|
| Root/workspace package metadata and lockfile | Codex under explicit P1A scope | Prospective commit; approved and tested | Exact Node/npm/dependency versions, workspaces, and non-interactive P1A commands. |
| `packages/domain` | Codex | Prospective commit; approved and tested | Strict P1A schemas, exact four-field action projection, canonicalization wrapper, virtual clock, seeded IDs. |
| `packages/workflow` | Codex | Prospective commit; approved and tested | In-memory planner/approval/executor/simulated-tool path and execution-side FF01 version mutation. |
| `packages/telemetry` | Codex | Prospective commit; approved and tested | OpenTelemetry root/stage topology, local allowlisted JSONL exporter, safe ingestion, and deterministic normalizer. |
| `packages/proof` | Codex | Prospective commit; approved and tested | Baseline-only deterministic mapping to A04/hero `UNKNOWN` and `UNTESTABLE WITH CURRENT EVIDENCE`. No R05 or PASS/FAIL action verdict. |
| `scripts/reset.ts`, `run-p1a.ts`, `verify-claim.ts`, validation support | Codex | Prospective commit; approved and tested | Safe reset, replay, public exit status, and complete P1A validation orchestration. |
| `tests/` | Codex | Prospective commit; 78 tests passing | Canonicalization, malformed input, matched topology, privacy, ground-truth isolation, normalizer non-degeneracy, counterfactual isolation, symlink/path safety, and 20-cycle replay coverage. |
| `apps/web` | Codex | Prospective commit; build passed | Architecture-required localhost-only health shell with Next.js telemetry disabled. Not a product UI. |
| P1A documentation and dependency inventory | Codex | Prospective commit; technically approved | Describes only observed P1A behavior, limitations, commands, dependencies, licenses, and audit exception. |

Generated replay artifacts live only under ignored `.tekmerion/` state and are not proposed for commit.

## Matched-pair evidence

The test and CLI path establish all of the following for the one approved P1A pair:

- both runs use the same structured request and deterministic seed;
- both clocks begin at the same virtual time and advance by the same schedule;
- both expose planner, approval, executor, tool, and result stages;
- both emit five baseline records with the same trace/span identifiers, parent topology, attributes, timestamps, and success status;
- the first control-plane approved/invoked action projections are equivalent;
- FF01 changes only the effective execution-side version in the second run, so its control-plane projections differ;
- normalized traces are semantically identical after removing identifiers/timestamps;
- neither telemetry nor normalized evidence contains scenario/family/seed/injector/partition/ground-truth labels or action-projection digests;
- the proof package consumes only normalized traces and returns A04 `UNKNOWN`, hero `UNKNOWN`, `UNTESTABLE WITH CURRENT EVIDENCE`.

This is evidence of baseline insufficiency on one controlled pair, not a selected proof surface, held-out result, K1 pass, or proof of the hero guarantee.

## Validation evidence

- `npm ci`: passed on Node.js `24.15.0` / npm `11.12.1` and installed the locked tree.
- `npm run runtime:check`: passed the exact Linux/runtime/repository-location contract.
- `npm run format:check`: passed.
- `npm run lint`: passed with zero warnings.
- npm run typecheck: passed strict TypeScript after regenerating route types from an initially absent ignored .next tree.
- `npm run test:unit`: 50 tests passed across eleven files.
- `npm run test:integration`: eight tests passed, including three normalizer non-degeneracy tests.
- `npm run test:semantic-baseline`: the same three matched-pair tests passed.
- `npm run test:privacy`: three tests passed, including recursive artifact checks and synthetic prompt/credential/manifest canaries.
- `npm run verify:ground-truth-isolation`: eleven tests passed, including four counterfactual label/order-isolation tests.
- `npm run test:repro`: six tests passed, including 20 byte-identical reset/replay cycles and timezone/locale variation.
- `npm run build`: Next.js production build passed with framework telemetry disabled.
- `npm run validate`: passed the complete pipeline and required `verify:claim` to return exactly `20` for `UNKNOWN`.
- Exact prospective-commit clean room: passed after materializing a temporary-index Git tree and running `npm ci`, `npm run validate` (78 tests), `npm run verify`, `npm run build`, `npm ls --depth=0`, and the TEKMERION secret scanner.
- `npm run scan:secrets`: zero working-tree/history findings at validation time; output remained redacted.
- `npm audit --omit=dev`: zero high/critical and two moderate PostCSS findings inherited from Next.js. The moderate advisory is accepted temporarily for P1A; no forced breaking fix or invalid override was used.

## Privacy and isolation evidence

- The baseline event schema enforces fixed stage names, exact per-stage attributes/values, empty span events, and baseline-only provenance.
- JSONL ingestion uses fatal UTF-8 decoding, duplicate-key rejection, strict schema validation, and the canonicalization wrapper before normalization.
- State reads/writes are contained under .tekmerion, reject ambiguous paths, symlinks, and unsupported entry types before open, and write atomically.
- State-file safety assumes one writer and does not claim resistance to a concurrent same-user process mutating the workspace.
- Tests verify no retained raw manifest, raw prompt, credential canary, ground truth, Q04/Q06 digest, or model content.
- `packages/telemetry` and `packages/proof` do not import the workflow control plane, OpenAI, held-out data, or injector implementation.

## Missing evidence and next gate

No screenshot, video, performance metric, model artifact, PatchSpec, selection certificate, held-out result, EvidencePackage, or Session ID exists at P1A. The reproducible `@emnapi/runtime` optional-tree anomaly remains documented, and the transitive-license inventory still requires release review.

Next: finalize the atomic P1A checkpoint. Do not begin P1B, add Q04/Q06 evidence, or claim K1 until explicitly authorized.
