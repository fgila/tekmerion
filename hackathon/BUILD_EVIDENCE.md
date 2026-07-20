# TEKMERION Build Evidence

## Status

P0/K0 and P1A are committed; P1A logic and tests received human technical approval. The current uncommitted P1B candidate passes its automated K1 checks and is stopped for explicit human review. Baseline A04/hero remain `UNKNOWN`; selected compliant is R05 `TRUE` / A04 `PASS`, selected FF01 is R05 `FALSE` / A04 `FAIL`, and the hero remains `UNKNOWN` in both. No human K1 approval, canonical experiment, GPT-5.6 integration, held-out result, P2 patch, or complete judge UI is claimed.

## Responsibility boundaries

| Contributor or subsystem | Responsibility | Current evidence |
|---|---|---|
| Human | Product identity, hero/fallback guarantees, normative hierarchy, formal semantics, acceptance gates, dependency exceptions, and approval decisions. | Frozen specification tags; approved P0/K0 and P1A technical checkpoint; explicitly authorized P1B; K1 decision pending. |
| Codex | Materialize requested repository changes, add deterministic/adversarial validation, and report results without self-approval. | Committed P1A plus the current uncommitted P1B implementation, fixtures, tests, and closeout evidence. |
| GPT-5.6 | Future schema-validated claim and semantic evidence candidates, with live or recorded provenance. | None. P1A and P1B make no model call and contain no recorded model artifact. |
| Deterministic runtime | Run the bounded workflow, emit/normalize allowlisted telemetry, evaluate predicates, select the bounded surface, and preserve isolation. | Matched baseline blindness; selected R05 outcomes; total verdict semantics; exact toy predicate-subset oracle. |

No model output determines `PASS`, `FAIL`, `UNKNOWN`, or `ERROR`. Codex does not approve its own changes. P1A received human technical approval; the P1B result is deterministic and awaits the human K1 decision.

## Human decisions evidenced

- Use TEKMERION as a Proof Surface Compiler for approval-bound execution.
- Preserve the seven-obligation hero guarantee and the A04-only documented fallback.
- Place `docs/FORMAL_MODEL.md` between NFR and Experiment in the normative hierarchy.
- Define `CanonicalActionProjection` with exactly `tool`, `resource`, `effect`, and `arguments`.
- Reserve Q04 for the approval boundary and Q06 for independent reconstruction at the actual tool boundary.
- Keep state and preconditions outside the action projection.
- Complete P0/K0 before implementation.
- Implement P1A baseline only, then stop before Q04/Q06 proof-surface instrumentation for explicit human review.
- Implement P1B only through the deterministic Q04/Q06/R05 and bounded toy-oracle slice, then stop at K1 for explicit human review.

## Specification and checkpoint provenance

| Artifact | Identifier | Meaning |
|---|---|---|
| Original specification commit/tag | `50370ff9999d0243a2453bc77ccd1456fdb7251b` / `spec-v1.1` | Frozen original pre-implementation specification. |
| Runtime commit | `1a924f545be32985b469c232bfedb01a48af31b9` | Node.js reference-runtime pin. |
| Corrected specification commit/tag | `ce7cfcebf548510cfde9193ea41cb95e886fa08b` / `spec-v1.1.1` | Human-approved hierarchy/action-projection correction. |
| P1B baseline | `116aa306eafd90eda1493e7b4c624962796b24d3` | Committed P1A checkpoint and starting point for the current uncommitted P1B candidate. |

Product research and concept development predated implementation. No Session ID is recorded in this evidence file.

## P1A artifact ledger - historical closeout state

The state column records the prospective-commit review state at P1A closeout. P1A was subsequently committed at `116aa306eafd90eda1493e7b4c624962796b24d3`.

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
- neither baseline telemetry nor baseline normalized evidence contains scenario/family/seed/injector/partition/ground-truth labels or action-projection digests;
- the proof package consumes only normalized traces and returns A04 `UNKNOWN`, hero `UNKNOWN`, `UNTESTABLE WITH CURRENT EVIDENCE`.

This P1A evidence is baseline-insufficiency evidence only; it is not a selected proof surface, held-out result, K1 pass, or proof of the hero guarantee.

## P1A validation evidence - historical closeout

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

## P1B K1-candidate evidence

- `npm ci` installed 168 locked packages under Node.js `24.15.0` / npm `11.12.1`; `package-lock.json` remains byte-unchanged.
- `npm run format:check`, `npm run lint -- --max-warnings=0`, and `npm run typecheck` passed.
- Repository-derived closure authority is 28 modified paths, 32 created paths, zero deleted paths, and 60 total prospective commit paths. The 55/159 report was an earlier pre-remediation snapshot; 60/184 followed verifier-input and isolation remediation; the final context-comparability and empty-surface cases bring the unchanged 60-path manifest to 189 tests.
- The single complete Vitest invocation passed 189 non-overlapping tests across 36 files: 111 unit, 44 integration, 11 privacy, 15 isolation, and eight reproducibility tests.
- `npm run test:verdict-semantics`, `test:selector:oracle`, `test:equal-cost-class`, and `test:coverage-annotations` passed their focused contracts.
- `npm run p1:vertical-slice -- --check` verified the prospective P1B fixture files without rewriting them: baseline A04 `UNKNOWN`; selected compliant `TRUE`/`PASS`; selected FF01 `FALSE`/`FAIL`; hero `UNKNOWN`/`UNKNOWN`; eight toy subsets and two equal-cost optima.
- The exact toy oracle found six sufficient subsets and selected representative `TR01` / `TQ01` only after preserving the two-member optimal class.
- `npm run test:verify-claim-contract` passed 22 tests: neutral `selected-1` A04 is `0`, neutral `selected-2` A04 is `10`, default hero and baseline A04 are `20`, invalid input is `30`, and runtime/integrity errors are `40`. The suite also covers strict field/profile rejection, real allowlisted-field canaries, the default persisted loader, missing files, duplicate JSON keys, invalid UTF-8, symlinks, producer failure, and redaction.
- `npm run verify`, `npm run build`, `npm run scan:secrets`, and `npm run validate` passed. The scanner reported zero findings.
- `npm audit --omit=dev --audit-level=high` exited zero with no high/critical production finding and two accepted moderate PostCSS findings. The clean install reproduced the documented `@emnapi/runtime@1.11.2` optional-tree extraneous anomaly.
- Focused formal and security re-reviews found no remaining blocker after evaluator-failure containment, malformed-present and impossible-order `ERROR` precedence, schema-invalid mutation blocking, claim-level integrity `ERROR`, matched selected identifiers, normalized-only verifier input, static verifier isolation, complete precedence powerset, and block-before-emission privacy remediations.

## Privacy and isolation evidence

- Baseline evidence retains only the four approved semantic attributes and no Q04/Q06 values.
- Beyond baseline generic telemetry, the selected profile adds only boundary-specific HMAC digests and exact algorithm/schema/canonicalization metadata as claim-specific action evidence; raw projections, manifests, prompts, keys, and control labels are absent from telemetry, normalized evidence, the strict verification input, and proof artifacts.
- A separate producer writes `tekmerion.p1-verification-input/1.0` with only neutral baseline/selected normalized-trace tuples. The public verifier safely loads that file and independently recomputes outcomes without importing P1B workflow, fault-injector, scenario, or control-plane code.
- Emission validates digest encodings and metadata literals before persistence; adversarial canary tests cover both digest keys and all four metadata keys.
- JSONL ingestion rejects invalid UTF-8, duplicate keys, invalid schema, unsafe paths, symlinks, and unsupported entries. State writes are local and atomic.
- The fixed fixture check/write path assumes no concurrent same-user race; this is a documented non-blocking K1 limitation.
- Counterfactual labels, fault-family names, expected results, and presentation order cannot change normalized evidence or deterministic verdicts.
- `packages/telemetry`, `packages/proof`, and the public verifier scripts do not import workflow control-plane truth, OpenAI, held-out data, or injector implementation.

## Missing evidence and next gate

A toy-universe selection certificate exists only as implementation-validation evidence. No canonical/full-experiment selection certificate, held-out result, `EvidencePackage`, model artifact, PatchSpec, screenshot, video, performance metric, or Session ID exists. FF02-FF04, GPT-5.6, P2 patching, and the full UI remain unimplemented.

The automated K1 candidate passes, but human K1 approval is pending. Stop without staging or committing and do not begin later work.
