# TEKMERION Build Evidence

## Status

P0/K0, P1/K1, P2/K2, P3A, and the live-request lifecycle hardening are committed. One later human-controlled GPT-5.6 Sol request completed at the transport layer, but local semantic policy rejected the structurally valid response and retained no candidate. The compiler contract is now split into a bounded model proposal and deterministic assembly; all offline validation passes. No recorded model artifact, executable held-out result, full-catalog selection, PatchSpec, `EvidencePackage`, or complete judge UI is claimed.

## Responsibility boundaries

| Contributor or subsystem | Responsibility                                                                                                                                              | Current evidence                                                                                                                                                    |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Human                    | Product identity, hero/fallback guarantees, normative hierarchy, formal semantics, acceptance gates, dependency exceptions, and approval decisions.         | Frozen specification tags; approved P0/K0, P1/K1, P2/K2, and P3A; explicitly authorized one live call, observed its local rejection, and requested this correction. |
| Codex                    | Materialize requested repository changes, add deterministic/adversarial validation, and report results without self-approval.                               | Committed P1/P2/P3A/lifecycle work plus the current scoped ModelProposal/assembler correction, tests, and evidence.                                                 |
| GPT-5.6                  | Propose bounded semantic interpretations and candidate/mapping selections with explicit live or recorded provenance.                                        | One live response completed but was rejected by local semantic policy; no candidate or recorded artifact was retained.                                              |
| Deterministic runtime    | Run the bounded workflow, assemble/validate compiler output, emit/normalize evidence, evaluate predicates, select bounded surfaces, and preserve isolation. | Canonical registry hydration, dependency closure, mapping/path-policy derivation, final reassembly validation, and the prior P1/P2 evidence.                        |

No model output determines `PASS`, `FAIL`, `UNKNOWN`, or `ERROR`. Codex does not approve its own changes. The rejected response was not persisted or reused as a fixture, and no further live call occurred during this correction.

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
- After human K1 approval and the atomic P1 commit, implement only the deterministic 12-pair synthesis baseline catalog and stop at K2 before P3.
- Implement and validate only the P3A offline claim-compiler boundary, then stop before any live OpenAI request or candidate promotion.

## Specification and checkpoint provenance

| Artifact                           | Identifier                                                 | Meaning                                                                                                  |
| ---------------------------------- | ---------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| Original specification commit/tag  | `50370ff9999d0243a2453bc77ccd1456fdb7251b` / `spec-v1.1`   | Frozen original pre-implementation specification.                                                        |
| Runtime commit                     | `1a924f545be32985b469c232bfedb01a48af31b9`                 | Node.js reference-runtime pin.                                                                           |
| Corrected specification commit/tag | `ce7cfcebf548510cfde9193ea41cb95e886fa08b` / `spec-v1.1.1` | Human-approved hierarchy/action-projection correction.                                                   |
| P1B baseline                       | `116aa306eafd90eda1493e7b4c624962796b24d3`                 | Committed P1A checkpoint and starting point for the subsequently committed P1B work.                     |
| K1 checkpoint / P2 baseline        | `7fad2b81d893dddae168c163295ec6cfa30cf337`                 | Human-approved, committed, and pushed P1/K1 checkpoint; starting point for the uncommitted P2 candidate. |

Product research and concept development predated implementation. No Session ID is recorded in this evidence file.

## P1A artifact ledger - historical closeout state

The state column records the prospective-commit review state at P1A closeout. P1A was subsequently committed at `116aa306eafd90eda1493e7b4c624962796b24d3`.

| Artifact                                                                | Creator                        | State                                    | Evidence claim                                                                                                                                                                                |
| ----------------------------------------------------------------------- | ------------------------------ | ---------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Root/workspace package metadata and lockfile                            | Codex under explicit P1A scope | Prospective commit; approved and tested  | Exact Node/npm/dependency versions, workspaces, and non-interactive P1A commands.                                                                                                             |
| `packages/domain`                                                       | Codex                          | Prospective commit; approved and tested  | Strict P1A schemas, exact four-field action projection, canonicalization wrapper, virtual clock, seeded IDs.                                                                                  |
| `packages/workflow`                                                     | Codex                          | Prospective commit; approved and tested  | In-memory planner/approval/executor/simulated-tool path and execution-side FF01 version mutation.                                                                                             |
| `packages/telemetry`                                                    | Codex                          | Prospective commit; approved and tested  | OpenTelemetry root/stage topology, local allowlisted JSONL exporter, safe ingestion, and deterministic normalizer.                                                                            |
| `packages/proof`                                                        | Codex                          | Prospective commit; approved and tested  | Baseline-only deterministic mapping to A04/hero `UNKNOWN` and `UNTESTABLE WITH CURRENT EVIDENCE`. No R05 or PASS/FAIL action verdict.                                                         |
| `scripts/reset.ts`, `run-p1a.ts`, `verify-claim.ts`, validation support | Codex                          | Prospective commit; approved and tested  | Safe reset, replay, public exit status, and complete P1A validation orchestration.                                                                                                            |
| `tests/`                                                                | Codex                          | Prospective commit; 78 tests passing     | Canonicalization, malformed input, matched topology, privacy, ground-truth isolation, normalizer non-degeneracy, counterfactual isolation, symlink/path safety, and 20-cycle replay coverage. |
| `apps/web`                                                              | Codex                          | Prospective commit; build passed         | Architecture-required localhost-only health shell with Next.js telemetry disabled. Not a product UI.                                                                                          |
| P1A documentation and dependency inventory                              | Codex                          | Prospective commit; technically approved | Describes only observed P1A behavior, limitations, commands, dependencies, licenses, and audit exception.                                                                                     |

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

## P1B K1-candidate evidence — historical closure

- `npm ci` installed 168 locked packages under Node.js `24.15.0` / npm `11.12.1`; `package-lock.json` remains byte-unchanged.
- `npm run format:check`, `npm run lint -- --max-warnings=0`, and `npm run typecheck` passed.
- Repository-derived closure authority is 28 modified paths, 32 created paths, zero deleted paths, and 60 total prospective commit paths. The 55/159 report was an earlier pre-remediation snapshot; 60/184 followed verifier-input and isolation remediation; the final context-comparability and empty-surface cases bring the unchanged 60-path manifest to 189 tests.
- The single complete Vitest invocation passed 189 non-overlapping tests across 36 files: 111 unit, 44 integration, 11 privacy, 15 isolation, and eight reproducibility tests.
- `npm run test:verdict-semantics`, `test:selector:oracle`, `test:equal-cost-class`, and `test:coverage-annotations` passed their focused contracts.
- `npm run p1:vertical-slice -- --check` verified the prospective P1B fixture files without rewriting them: baseline A04 `UNKNOWN`; selected compliant `TRUE`/`PASS`; selected FF01 `FALSE`/`FAIL`; hero `UNKNOWN`/`UNKNOWN`; eight toy subsets and two equal-cost optima.
- The exact toy oracle found six sufficient subsets and selected representative `TR01` / `TQ01` only after preserving the two-member optimal class.
- `npm run test:verify-claim-contract` passed 23 tests: neutral `selected-1` A04 is `0`, neutral `selected-2` A04 is `10`, default hero and baseline A04 are `20`, invalid input is `30`, and runtime/integrity errors are `40`. The suite also covers strict field/profile rejection, real allowlisted-field canaries, the default persisted loader, missing files, duplicate JSON keys, invalid UTF-8, symlinks, producer failure, and redaction.
- `npm run verify`, `npm run build`, `npm run scan:secrets`, and `npm run validate` passed. The scanner reported zero findings.
- `npm audit --omit=dev --audit-level=high` exited zero with no high/critical production finding and two accepted moderate PostCSS findings. The clean install reproduced the documented `@emnapi/runtime@1.11.2` optional-tree extraneous anomaly.
- Focused formal and security re-reviews found no remaining blocker after evaluator-failure containment, malformed-present and impossible-order `ERROR` precedence, schema-invalid mutation blocking, claim-level integrity `ERROR`, matched selected identifiers, normalized-only verifier input, static verifier isolation, complete precedence powerset, and block-before-emission privacy remediations.

K1 was subsequently human-approved and committed at `7fad2b81d893dddae168c163295ec6cfa30cf337`.

## P2 K2-approved evidence

- The strict versioned synthesis catalog contains exactly 12 deterministic rows, exact required seeds/mutations, and three pairs per FF01-FF04 family. It produces 12 compliant and 12 violating executions.
- Every reference run is semantically `COMPLIANT`. Injected failures are FF01 A04 x3, FF02 A05 x3, FF03 A07/A02/A06, and FF04 A04 x3; these results derive from action projections, independently read state projections, approval-ledger transitions, session/workflow identity, and virtual time before expected labels are asserted.
- FF01 mutates executor-visible planning state. FF04 mutates an independently cloned invocation inside the simulated deploy adapter after executor validation and immediately before the local side effect. Their action-chain signatures remain distinct.
- Every matched pair emits the same five generic baseline records, raw baseline bytes, status, topology, relative timing, and deterministic identifier procedure. All 12 normalized pairs are equal and return hero `UNKNOWN` / `UNTESTABLE WITH CURRENT EVIDENCE` with reason `CLAIM_SPECIFIC_EVIDENCE_ABSENT` and A01-A07 missing.
- All six mandatory compliant controls execute without scenario-ID/family/label branching: benign nonprojected state change, property-order digest invariance, one-tick-inside freshness, distinct valid approvals, relevant-state change/reversion, and independently normalized equivalent executor arguments.
- The P2 normalizer is non-constant and detects event count, generic status, stage name/order, missing/duplicate stage, topology, and relative-timing changes. A distinguishable or incomplete pair is rejected rather than classified as untestable.
- Independent counterfactuals cover scenario ID, family, variant, partition, injector name, expected truth, expected verdict, catalog order, pair-member presentation order, and file order. None can alter normalized evidence or `UNKNOWN`.
- The separate P1 selected-evidence fixture returns `ALREADY TESTABLE` for A04 with PASS/FAIL observations and an empty recommendation list.
- No executable held-out mutation body or directory exists. Static dependency guards and the focused held-out-isolation suite pass; no held-out validation or selection was run.
- Twenty complete reset/replay cycles produced one byte-identical semantic summary while exercising 480 unique ephemeral execution contexts. Context identifiers, digests, raw action/state objects, ledger details, and control labels are absent from telemetry, normalized evidence, and public results.
- The complete non-overlapping Vitest run passed 243 tests across 46 files: 141 unit, 53 integration, 13 privacy, 27 isolation, and nine reproducibility tests. All P1 baseline, selected R05, verdict, digest-context, empty-surface, and toy-oracle regressions remain green.
- `npm ci`, lockfile-diff, formatting, lint, strict typecheck, focused P2 commands, fixture check/drift rejection, direct CLI exit `2`, P1 replay, build, production audit, and the complete validation pipeline pass under Node.js `24.15.0` / npm `11.12.1`.
- No dependency, lockfile, governing specification, held-out payload, model integration, patching path, or UI feature was added. The moderate PostCSS advisory remains temporarily accepted; high/critical production findings remain zero.
- This evidence is human-reviewed and K2-approved. The atomic P2 commit is pending in this operation; held-out scenarios were neither implemented nor inspected, and P3 has not started.

## P3A offline claim-compiler evidence

- P3A adds an offline-first `packages/compiler` boundary with exact A01-A07, Q01-Q12, and R01-R10 registries; a bounded 12-symbol repository index; short numbered excerpts; canonical manifest and prompt construction; strict contracts; semantic/path validation; and fake, recorded, and live transports.
- Candidate output cannot set verdicts, primary cost, tie breaks, source code, commands, thresholds, or approved obligation coverage. Deterministic code revalidates IDs, dependencies, mappings, path/symbol allowlists, required rejected alternatives, claims, provenance mode, and the recomputed manifest digest.
- The trusted prompt is separate from explicitly delimited untrusted repository excerpts. Inputs exclude held-out payloads, synthesis ground truth/control-plane records, raw prompts, raw action manifests, Git secrets, and credentials.
- Live transport is fixed to `gpt-5.6-sol` through the official OpenAI SDK Responses API, strict structured output, low reasoning, no tools, `store=false`, a 24,000-token ceiling, a 90-second timeout, and only one structural-validation retry. No request was made.
- Recorded replay is fixed to `fixtures/model/claim-compiler-reviewed.json`, uses the same validators, and returns stable unavailable status `20` because no human-reviewed fixture exists.
- Live output is restricted to ignored `.tekmerion/compiler/`, rejects symlinks and overwrite, and is labeled `live-candidate` / `pending-human-review`. The compiler provides no promotion path.
- Exact `openai@6.48.0` (Apache-2.0) is scoped only to the compiler workspace. The lockfile adds the workspace and SDK; existing Zod satisfies the optional peer, so no additional required transitive runtime package was introduced.
- `npm run test:compiler` passed 61 tests across ten files: strict contracts, registries, manifest/index bounds, semantic validation, path policy, prompt-injection handling, transport retry/error rules, privacy, package boundaries, live persistence, and CLI exit behavior.
- `npm run compiler:validate` and `npm run compiler:index` passed with seven obligations, twelve probes, ten predicates, twelve symbols, twelve excerpts, and manifest digest `sha256:3e50178ecd703463cfac4a360a38a68135931253fefc0d684f00e3e525a97f69`.
- The complete `npm run validate` passed under Node.js `24.15.0` / npm `11.12.1`, including 61 compiler tests, 141 unit tests, 53 integration tests, 13 privacy tests, 27 isolation tests, nine reproducibility tests, P1/P2 replay, build, secret scan, and expected public verifier status `20`.
- `npm run scan:secrets` reported zero findings across 175 working-tree files and seven commits. `npm audit --omit=dev --audit-level=high` reported no high/critical production finding and the two existing moderate PostCSS findings.
- No live candidate, recorded fixture, held-out result, PatchSpec, full-catalog selection certificate, EvidencePackage, screenshot, metric, credential, or Session ID was created. The P3A offline compiler is human-reviewed and approved; it is not model output.

## Privacy and isolation evidence

- Baseline evidence retains only the four approved semantic attributes and no Q04/Q06 values.
- Beyond baseline generic telemetry, the selected profile adds only boundary-specific HMAC digests and exact algorithm/schema/canonicalization metadata as claim-specific action evidence; raw projections, manifests, prompts, keys, and control labels are absent from telemetry, normalized evidence, the strict verification input, and proof artifacts.
- A separate producer writes `tekmerion.p1-verification-input/1.0` with only neutral baseline/selected normalized-trace tuples. The public verifier safely loads that file and independently recomputes outcomes without importing P1B workflow, fault-injector, scenario, or control-plane code.
- Emission validates digest encodings and metadata literals before persistence; adversarial canary tests cover both digest keys and all four metadata keys.
- JSONL ingestion rejects invalid UTF-8, duplicate keys, invalid schema, unsafe paths, symlinks, and unsupported entries. State writes are local and atomic.
- The fixed fixture check/write path assumes no concurrent same-user race; this is a documented non-blocking K1 limitation.
- Counterfactual labels, fault-family names, expected results, and presentation order cannot change normalized evidence or deterministic verdicts.
- `packages/telemetry`, `packages/proof`, and the public verifier scripts do not import workflow control-plane truth, OpenAI, held-out data, or injector implementation.
- P2 baseline evidence adds no Q04/Q06 or other claim-specific field. Its approval/tool digests are ephemeral boundary audits only and never enter baseline normalization or assessment.
- P2 detailed truth is isolated in ignored `.tekmerion/control/`; the tracked report uses neutral pair ordinals and contains no scenario, family, injector, partition, expected-result, action, state, ledger, digest, context, or key material.

## P3 live semantic-contract correction evidence

- One human-controlled GPT-5.6 Sol Responses API request completed successfully at the transport layer in 67,828 ms and returned response ID `resp_0316b21cebb4ad09016a5eedd0ea608194b3d3c7a4f8226387`. The then-current local semantic validator rejected the structurally valid response for incomplete Q/R universes, model-authored path/prohibited-modification policy, and operative prohibited raw-content proposals. No candidate file or recorded artifact was retained.
- Root cause was a contract/authority mismatch: output schema 1.0 asked the model to reproduce complete canonical definitions, evaluator dependencies, physical mappings, and fixed patch policy while deterministic validation correctly refused model drift.
- `ModelProposal` 1.0 now contains only semantic interpretation, obligation recommendations, unique candidate selections, stable mapping-ID recommendations, explicitly rejected alternatives, mapping-ID-only patch intent, fixed test-intent IDs, assumptions, and limitations.
- The deterministic assembler expands canonical probe dependency closure; hydrates probe, predicate, evaluator, behavior, mapping, and coverage definitions; resolves mapping IDs through the approved symbol index; derives physical paths/symbols; and supplies fixed path, protected-modification, and test policy. Final output 1.1 embeds the proposal for review, but reassembly equality and the semantic digest make deterministic fields authoritative.
- Unknown/duplicate IDs, model-defined evaluator/dependency/coverage fields, arbitrary paths, protected-policy changes, operative raw content, commands, source code, verifier outcomes, verdicts, costs, tie breaks, and minimality claims remain rejected. Required raw-content concepts are allowed only inside explicitly rejected alternatives.
- Live transport parses only `ModelProposal`; reviewed recorded output extracts its embedded proposal and re-enters the same assembler and validator. Timeout 90,000 ms, `maxRetries: 0`, structural-only repair, semantic no-retry, redaction, atomic output, no held-out input, and no-network recorded mode are unchanged.
- Offline validation passed: 80 compiler tests across 11 files, 13 privacy tests, 27 isolation tests, 2 focused held-out-isolation tests, formatting, zero-warning lint, strict typecheck, compiler validation, complete `npm run validate`, secret scan, and diff checks. Compiler validation reported `liveCallPerformed: false`; no request or credential access occurred during this correction.

## Missing evidence and next gate

A toy-universe selection certificate exists only as P1 implementation-validation evidence. The P3A offline compiler exists, but no full-catalog proof-surface selection certificate, executable held-out result, `EvidencePackage`, live or recorded model artifact, PatchSpec, screenshot, video, performance metric, or Session ID exists. Patch generation, ablation, performance work, and the full UI remain unimplemented.

The semantic-contract correction passes offline validation and is ready for its exact checkpoint. Stop before P4. Any subsequent live call remains a separate human-controlled action with no automatic promotion.

## P3 semantic-rejection observability evidence

- A second human-controlled GPT-5.6 Sol Responses API request completed at the transport layer in 24,427 ms with response ID `resp_0336638251c6d70c016a5eff45c0988197846907022272a049`. The returned `ModelProposal` was structurally valid, failed local semantic policy, and produced no candidate file. The only prior local diagnostic was `operative model output proposes prohibited content`, which could not identify a true unsafe proposal versus safe explanatory rejection language.
- The correction classifies recommendation IDs/PatchIntent references as operative, interpretation/rationale/assumptions/limitations as explanatory, and canonical rejected alternatives as explicitly non-operative. Negative phrases such as "do not capture raw prompts" are accepted; positive raw-content designs outside rejected context remain rejected.
- Compiler-local recommendation dispositions are explicit for every Q/R candidate: Q01-Q11 and R01-R09 are eligible; Q12 is a prohibited trace-lineage negative control; R10 is advisory-only. Q11 remains the eligible scoped approval-context keyed digest. Q12 and R10 cannot enter operative recommendations or PatchIntent.
- Semantic diagnostics are independent structured records with stable rule ID, JSON Pointer, field class, safe category, optional canonical candidate/mapping ID, and digest/length metadata for free text. They never contain the offending prose. Rules cover eligibility, advisory/prohibited patch references, coverage/closure/mapping relationships, positive raw-content designs, source code, shell commands, credentials, authorization headers, paths, policy bypass, model verdicts, unsupported proof/minimality/held-out claims, symbol resolution, deterministic assembly, and provenance.
- The opt-in `--rejected-output .tekmerion/compiler/rejected-proposal.json` path is preflighted and disabled by default. It is invoked only after a structurally valid live proposal fails semantic policy; it never runs for authentication, authorization, quota, refusal, network, timeout, interruption, incomplete, or structural failures.
- Quarantine output is atomic, no-overwrite, symlink/path-escape rejecting, ignored by Git, and labeled `live-rejected` / `rejected-by-policy`. It can contain the parsed structured proposal and sanitized provenance/digests/diagnostics, but omits the proposal when unsafe explanatory content caused rejection. It contains no API key, authorization header, raw request/response body, chain of thought, repository excerpt, held-out data, runtime truth, or verifier result, and recorded mode rejects its schema.
- Trusted prompt 1.2 explicitly publishes eligible and negative-control dispositions, keeps PatchIntent ID-only, permits prohibited-design discussion only as rejected/limited explanation, and forbids code, commands, paths, raw payloads, model verdicts, proof/global-minimality claims, and completed held-out claims. It contains no expected winner or runtime verdict.
- Focused offline evidence passes: zero-warning lint, strict typecheck, 106 compiler tests across 13 files, and compiler boundary validation. Tests cover accepted negative raw-content explanation, accepted canonical rejected alternatives, positive raw-design rejection, exact Q12 rule/path, eligible subsets, R10 patch exclusion, code/command/path rejection, credential-safe diagnostics, independent multiple failures, explicit-only quarantine, atomic no-overwrite, Git ignore, path/symlink rejection, unsafe-proposal omission, recorded-mode rejection, absent flag, upstream/structural failure absence, SIGINT absence, and zero network use.
- Compiler validation reports manifest digest `sha256:1699c74dd9e22dfef70d436974214d63d6f4cf7d3b5f5519f4c6a0430d50024a`, prompt template 1.2, `liveCallPerformed: false`, and no held-out content. The complete offline matrix passed under Node.js `24.15.0` / npm `11.12.1`: formatting, zero-warning lint, strict typecheck, 106 compiler tests across 13 files, 141 unit tests, 53 integration tests, 13 privacy tests, 27 isolation tests, two focused held-out-isolation tests, nine reproducibility tests, P1/P2 replay, production build, expected `verify:claim` status `20`, and zero secret findings across 181 working-tree files and ten commits.
- No API request occurred in this correction turn, no credential file was read or sourced, no candidate/quarantine/recorded fixture was retained, and no P4 work began.

## Updated missing evidence and next gate

No live or recorded model artifact, selected full-catalog surface, executable held-out result, EvidencePackage, PatchSpec, screenshot, video, metric, or Session ID exists. The offline validation is complete; create the exact semantic-observability checkpoint, push only `main`, and stop before another human-controlled live call or P4.

## P3B reviewed GPT-5.6 artifact evidence

- The independently reviewed source is the exact ignored quarantine artifact with file SHA-256 `a657d9e041a8e8167d989c720d46a13115cb7093bd84b31361cf1189fa63aa69`, response ID `resp_0140bfc950c6f7a2016a5f2f99573481949e93573600411b1b`, and proposal semantic digest `sha256:57e7e28de1474d6aa28493444e48fef6f2f8ac165c8a16cf76428016b0870796`.
- GPT-5.6 produced a structurally and semantically meaningful A01-A07 proposal. Local policy quarantined it for one `PROHIBITED_DESIGN_IN_EXPLANATION` diagnostic at `/assumptions/2`. Human review identified “Selected evidence excludes raw prompts…” as a negative privacy constraint, not an affirmative raw-content proposal, and approved unchanged revalidation.
- The validator now recognizes `exclude`, `excludes`, `excluded`, and `excluding` as negative context only when the marker precedes each prohibited raw-content phrase. Tests preserve affirmative raw-content rejection, reject ambiguous wording, keep rejected alternatives non-operative, prohibit Q12 in operative selection, and keep R10 advisory-only.
- Deterministic promotion validates the fixed source path and regular-file type, raw checksum, strict quarantine schema, response ID, canonical proposal digest, current input-manifest digest, prompt-template version, canonical registries, symbol/evaluator/path resolution, final output schema, deterministic reassembly equality, and output semantic digest.
- `fixtures/model/claim-compiler-reviewed.json` is `recorded-reviewed` / `human-reviewed` with output semantic digest `sha256:2d8ae65a16dbe1c4063368f3cf7275d57b692ad66402c033a79bbdd03096d879`. Its embedded proposal recomputes to the approved source proposal digest; no recommendation, mapping, rejected alternative, PatchIntent, interpretation, assumption, or limitation was manually edited.
- Recorded replay succeeds with `OPENAI_API_KEY` removed. Fetch-spy tests prove zero network calls; the quarantine schema is rejected directly; paths and symbols re-resolve; no proposal field supplies runtime verdict, deterministic coverage, cost, minimality, or path policy.
- The fixture contains no rejection diagnostics, API keys, authorization headers, raw request/response body, chain of thought, held-out payload, runtime ground truth, or verifier result. The working-tree/history scanner reports zero findings.
- The complete validated matrix passed: 114 compiler tests, 141 unit tests, 53 integration tests, 13 privacy tests, 27 isolation tests, two held-out-isolation tests, nine reproducibility tests, P1/P2 replay, build, expected hero `UNKNOWN` exit `20`, and secret scan under Node.js `24.15.0` / npm `11.12.1`.
- The first full validation attempt stopped on one obsolete “fixture absent” test. It was retargeted to a deliberately unconfigured workspace; focused and complete reruns passed. This was a test expectation migration, not a model or promotion failure.
- P3B does not claim a selected A01-A07 surface, held-out validation, canonical full-hero minimality, universal correctness, or human-intent proof. Only A04 remains a fully validated proof slice; the hero remains `UNKNOWN`.

## Minimum no-key judge replay evidence

- The replay loads only strict committed P1, P2, P3B, and recorded-patch fixtures. It proves the recorded compiler performs zero fetch calls and starts Next.js only on `127.0.0.1` with `OPENAI_API_KEY` removed.
- The judge page displays the bounded guarantee, matched baseline blindness, reviewed GPT-5.6 candidates/mappings/rejections, historical Codex materialization, deterministic A04 outcomes, the complete 12-pair synthesis catalog, and explicit assumptions/limits.
- Historical patch provenance is fixed to P1A `116aa306eafd90eda1493e7b4c624962796b24d3` and P1B `7fad2b81d893dddae168c163295ec6cfa30cf337`, seven files, +905/-21, checksum `sha256:0ed595131c430b35e32cb90594b35acdf36fcb555e1ee4f1975709c66509a6bf`, `Codex-materialized` / `human-reviewed`.
- `env -u OPENAI_API_KEY npm run judge:check` returned HTTP 200 and verified baseline `UNKNOWN`, selected compliant `PASS`, selected FF01 `FAIL`, hero `UNKNOWN`, patch checksum, and localhost-only network.
- The final requested closeout passed in 160.5 seconds, including clean `npm ci`, formatting, zero-warning lint, strict types, privacy, ground-truth/held-out isolation, P1/P2 replay, build, audit, scanner, and one complete `npm run validate`.
- Full validation passed 114 compiler, 141 unit, 55 integration, 13 privacy, 27 isolation, and nine reproducibility tests. The scanner found zero findings across 195 working-tree files and 12 commits. The audit reported only the two documented moderate PostCSS advisories and no high/critical production finding.
- The in-app browser runtime remained unavailable because its Windows sandbox helper exited with `helper_unknown_error`; automated production rendering and HTTP checks passed, but interactive visual/responsive QA is explicitly pending.

## Final release-documentation evidence

- The release package promotes one coherent story across README, technical overview, recording script, Devpost, judge guide, and submission checklist. It links the hosted Workbench, reviewed model artifact, exact Codex patch, build evidence, and both Codex Session IDs.
- Status language is consistent: A04 and replay evidence are `VALIDATED`; the reviewed A01-A07 graph is a `CANDIDATE PLAN`; eight-subset/two-optimum selector evidence is `SELECTOR MECHANICS TESTED`; complete A01-A07 selection, held-out validation, global minimality, and arbitrary-repository compilation are `NOT YET EVALUATED`.
- The exact recording narration is 375 words with an expected runtime of approximately 2:40. It uses six real Workbench states and transitions, identifies GPT-5.6, Codex, human, and deterministic responsibilities, and closes with the required bounded-evidence statement.
- The hosted Workbench and health endpoint returned HTTP 200. Health reported `P3B_JUDGE_REPLAY` / `recorded-no-key`.
- Deterministic replay validation passed with baseline A04 `UNKNOWN`, compliant A04 `PASS`, altered A04 `FAIL`, hero `UNKNOWN`, reviewed model digest `sha256:2d8ae65a16dbe1c4063368f3cf7275d57b692ad66402c033a79bbdd03096d879`, and recorded patch checksum `sha256:0ed595131c430b35e32cb90594b35acdf36fcb555e1ee4f1975709c66509a6bf`.
- `npm run judge:fixtures`, `npm run judge:check`, `npm run compiler:recorded`, `npm run p1:vertical-slice -- --check`, formatting, zero-warning lint, strict typecheck, secret scanning, and final diff/scope checks passed under Node.js `24.15.0` / npm `11.12.1`.
- The final diff is documentation-only. It changes no application code, tests, fixtures, package metadata, dependencies, experiments, formal specifications, or Git history. No model request occurred and no credential was read.
- All temporary release drafts were deleted. Video recording/upload, screenshots, repository/license confirmation, Devpost video entry, and final portal submission remain manual.
