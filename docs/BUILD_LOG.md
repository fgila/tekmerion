# TEKMERION Build Log

This log records implementation provenance and review gates. It must remain factual: planned artifacts are not reported as completed, and no test, model, experiment, patch, screenshot, measurement, validation result, or Session ID is invented.

## Specification and runtime baseline

| Commit                                     | Tag           | Recorded event                                                                                               |
| ------------------------------------------ | ------------- | ------------------------------------------------------------------------------------------------------------ |
| `50370ff9999d0243a2453bc77ccd1456fdb7251b` | `spec-v1.1`   | Original frozen pre-implementation specification: `docs: freeze TEKMERION pre-implementation specification`. |
| `1a924f545be32985b469c232bfedb01a48af31b9` | —             | Reference runtime pin: `chore: pin Node.js reference runtime`.                                               |
| `ce7cfcebf548510cfde9193ea41cb95e886fa08b` | `spec-v1.1.1` | Human-reviewed correction: `docs: align hierarchy and action projection contract`.                           |

`spec-v1.1` remains attached to the original specification commit. `spec-v1.1.1` identifies the corrected specification commit.

## Human decisions recorded before P0

1. Restore `docs/FORMAL_MODEL.md` to the normative hierarchy between `docs/NFR.md` and `docs/EXPERIMENT.md`.
2. Use `CanonicalActionProjection` with exactly these fields:

   ```text
   tool
   resource
   effect
   arguments
   ```

3. Q04 digests that projection at the approval boundary. Q06 independently reconstructs and digests it at the actual tool invocation boundary.
4. State and preconditions remain outside `CanonicalActionProjection` and belong to A05 through Q07, Q08, and R06.
5. P0 must stop at K0 for explicit human review; it may not begin P1.

## Pre-existing concept disclosure

TEKMERION product research and concept development predated implementation. The governing specifications were written and frozen before implementation began. Implementation had not started before P0.

This repository task is being carried out in the primary Codex implementation thread. No Session ID is recorded here.

## 2026-07-19 — P0 repository and governance bootstrap

- **Started:** `2026-07-19T03:52:24-06:00`
- **Baseline commit:** `ce7cfcebf548510cfde9193ea41cb95e886fa08b`
- **Task:** Create the repository/governance skeleton, local-output ignore policy, and dependency-free secret scanner allowed by P0.
- **Codex contribution:** P0 governance files, ignore policy, and secret scanner human-reviewed and approved at K0 for this atomic checkpoint.
- **GPT-5.6 product artifact:** None. GPT-5.6 runtime integration is future work.
- **Human decision:** The exact P0 scope and K0 acceptance conditions were explicitly approved. After review of the complete diff and scanner remediation, the human approved K0 and authorized the atomic P0 checkpoint commit.
- **Environment:** Ubuntu 24.04 under WSL2; login-shell nvm activation selects Node.js `v24.15.0` and npm `11.12.1`. A plain non-login WSL invocation may select system Node.js `v18.19.1` and npm `9.2.0`; global shell configuration and system Node remain unchanged.
- **Validation:** The P0 command set was executed in the current working tree:
  - Git root state, branch, HEAD, tag targets, and `origin/main...main` matched the approved baseline.
  - Login-shell nvm activation returned Node.js `v24.15.0` and npm `11.12.1`; plain non-login WSL returned Node.js `v18.19.1` and npm `9.2.0`.
  - `git diff --check` passed, and status contained only the approved P0 paths.
  - Required ignored-path probes matched; canonical fixture/result probes and `.env.example` remained trackable.
  - `node scripts/scan-secrets.mjs --working-tree --history` scanned 20 working-tree files and 3 commits with zero findings.
  - Isolated negative tests returned exit `1`, detected fixed categories in working-tree/history/ignored files, escaped a newline-bearing filename, and did not print the synthetic matched value.
  - Human review found that the initial ignored-file traversal would enumerate dependency and build trees after P1. The scanner was corrected to prune bulk directories at every depth while selectively including ignored secret-prone files and trees.
  - The remediation contract suite passed direct and nested pruning, selective ignored-path coverage, tracked/untracked/history and binary detection, symlink isolation, unusual-filename escaping, deterministic output, redaction, unsupported-entry handling, and exit codes `0`, `1`, and `2`.
  - Governing-document diff output was empty. No application, package metadata, dependency, fixture, test, model artifact, experiment result, or claim verdict was created.
- **Risks:** P0 provides governance and scanning only. It is not evidence that the application, tests, model integration, experiment, judge mode, or deterministic verifier work.
- **Checkpoint status:** K0 was human-reviewed and approved. P0 is complete at this checkpoint; P1 had not started.
- **Next gate:** Begin P1 only under a separate explicit human instruction.

## 2026-07-19 — P1A deterministic baseline vertical slice

- **Recorded:** `2026-07-19T12:50:01-06:00`
- **Baseline commit:** `fa48f5d820727e78d22af12d9db291c81d3a1479`
- **Task:** Implement only the deterministic P1A compliant/FF01 baseline pair, establish that current baseline telemetry is insufficient for A04, and stop before proof-surface instrumentation.
- **Codex contribution:** Exact npm workspace/runtime contracts; strict P1A schemas and canonicalization wrapper; virtual clock and seeded IDs; in-memory planner/approval/executor/simulated-tool workflow; FF01 execution-side manifest mutation; local OpenTelemetry JSONL exporter; pure normalizer; isolated control-plane comparison; deterministic baseline assessment; minimal Next.js health shell; adversarial unit/integration/privacy/isolation/replay tests; dependency inventory; updated P1A documentation.
- **GPT-5.6 product artifact:** None. No live or recorded model call, candidate, patch, verdict, metric, or model-derived artifact was used.
- **Human decision:** K0 and the P0 checkpoint were approved before this work. The human explicitly authorized P1A only, then technically reviewed and approved its logic and tests. P1B has not started and remains outside this checkpoint.
- **Runtime and dependencies:** Ubuntu 24.04 under WSL2; Node.js `v24.15.0`; npm `11.12.1`; exact versions and licenses are recorded in `docs/DEPENDENCIES.md`. A clean `npm ci` installed the locked tree successfully.
- **Observed behavior:** Both executions used the same request, seed, virtual schedule, stage sequence, five-event baseline trace, identifiers, and generic success status. The isolated control plane observed action equivalence for the first run and manifest drift for the second. Their normalized baseline traces were byte-semantically equal. Deterministic output was A04 `UNKNOWN`, hero `UNKNOWN`, and `UNTESTABLE WITH CURRENT EVIDENCE`.
- **Validation executed:**
  - `npm run runtime:check` passed with the exact Node/npm/Linux contract.
  - npm run format:check, npm run lint, and npm run typecheck passed; typecheck regenerated Next route types from an initially absent ignored .next tree.
  - npm run test:unit passed 50 tests across eleven files.
  - npm run test:integration passed eight tests across three files, including the normalizer non-degeneracy suite; npm run test:semantic-baseline separately passed the three matched-pair tests.
  - `npm run test:privacy` passed three tests, including generated-artifact and synthetic canary checks.
  - npm run verify:ground-truth-isolation passed eleven tests across three files, including counterfactual label and presentation-order isolation.
  - npm run test:repro passed six tests across two files, including 20 reset/replay cycles, timezone/locale variation, reset idempotence, and symlink refusal.
  - `npm run build` completed the Next.js production build with framework telemetry disabled.
  - `npm run validate` passed the complete P1A contract and accepted only the expected `verify:claim` status `20`.
  - Exact prospective-commit clean-room validation passed after materializing a temporary-index Git tree and running npm ci, npm run validate (78 tests), npm run verify, npm run build, npm ls --depth=0, and the TEKMERION secret scanner.
  - `npm run scan:secrets` reported zero findings in the working tree and Git history at validation time.
  - `npm audit --omit=dev` reported zero high/critical and two disclosed moderate PostCSS findings inherited from Next.js. The moderate advisory is accepted temporarily for P1A; no force fix or invalid override remains.
- **Generated artifacts:** Local replay files under `.tekmerion/telemetry/`, `.tekmerion/results/`, and `.tekmerion/control/`. They are ignored, secret-scanned, resettable, and not proposed for commit. No screenshot, Session ID, held-out result, experiment metric, selection certificate, EvidencePackage, or patch artifact was generated.
- **Risks and limits:** This is one controlled pair, not the full E0/E1 experiment or K1. The control-plane truth cannot be used by the proof package. The moderate PostCSS advisory is accepted temporarily for P1A, the reproducible `@emnapi/runtime` optional-tree anomaly remains documented, and the transitive-license inventory still requires release review. No Q04/Q06 evidence, R05, PASS/FAIL action verdict, selector, GPT-5.6 path, held-out data, patch workflow, or full product UI exists.
- **Checkpoint status:** The P1A technical checkpoint passes with 78 tests, human technical approval, and prospective-commit clean-room validation. Both A04 and the hero claim remain `UNKNOWN`; P1B has not started.
- **Next gate:** Finalize the atomic P1A checkpoint. Do not begin P1B or K1 work without a new human instruction.

## 2026-07-19 - P1B deterministic A04 proof-surface vertical slice - K1 candidate

- **Recorded:** `2026-07-19T18:09:37-06:00`
- **Baseline commit:** `116aa306eafd90eda1493e7b4c624962796b24d3`
- **Task:** Implement only the P1B Q04/Q06/R05 vertical slice and exact bounded toy selector, then stop at K1 for explicit human review.
- **Codex contribution:** Preserved the P1A baseline; added independent approval-boundary Q04 and tool-boundary Q06 construction, session-scoped HMAC evidence, selected telemetry/normalization, R05, aggregate verdict semantics, the exhaustive predicate-subset oracle, explicit fixtures, a separate normalized-input producer, an isolated public verifier, CLI exit contracts, and adversarial tests.
- **GPT-5.6 product artifact:** None. No live or recorded model call, candidate, patch, verdict, or metric was used.
- **Human decision:** P1B was explicitly authorized. Human approval of K1 remains pending; this uncommitted candidate does not self-approve the gate.
- **Observed behavior:** Baseline compliant and FF01 traces remain semantically identical, with A04 and hero `UNKNOWN`. Selected compliant evidence produces R05 `TRUE` and A04 `PASS`; selected FF01 evidence produces R05 `FALSE` and A04 `FAIL`. The hero remains `UNKNOWN` in both because A01-A03 and A05-A07 are uncovered.
- **Evidence boundary:** Q04 and Q06 digest exactly `tool`, `resource`, `effect`, and `arguments` under one ephemeral session HMAC context, using distinct projection objects, canonicalization calls, and HMAC calls. Raw projections, manifests, prompts, session keys, and control-plane labels are absent from telemetry, normalized evidence, the strict verification input, and proof artifacts; the separate ignored control-plane record remains outside verifier reach. Malformed selected values are blocked before emission.
- **Toy oracle result:** Three probes and three predicates yield eight subsets, six sufficient surfaces, and two complete equal-primary-cost optima. `TieBreakKey` selects representative `TR01` / `TQ01`; this is toy-universe implementation validation only.
- **Validation:** `npm ci`, lockfile-diff, format, lint, strict typecheck, 111 unit tests, 44 integration tests, 11 privacy tests, 15 isolation tests, eight reproducibility tests, focused formal suites, explicit fixture check, 23 public verifier-contract tests, replay, build, secret scan, production audit, and `npm run validate` all passed under Node.js `24.15.0` / npm `11.12.1`. The single authoritative full-suite Vitest run contains 189 non-overlapping passing tests across 36 files.
- **Review remediation:** Exact-oracle evaluator throws and invalid returns become predicate `ERROR` without aborting unrelated subsets; malformed present evidence and impossible ordering dominate weaker missing/ambiguity outcomes; schema-invalid tool/effect mutations are blocked before invocation and assess as R05/A04/hero `ERROR`; selected pairs share identifiers; and all 16 truth-presence combinations plus permutations remain covered. A separate producer writes a strict versioned normalized-only input, while the public verifier safely reads it and recomputes outcomes without workflow, fault-family, scenario, or control-plane access. Persisted-input tests cover added fields, real allowlisted-field canaries, profile mismatch, missing files, duplicate JSON keys, invalid UTF-8, symlinks, and exit `40` redaction. Focused formal and security re-reviews found no remaining blocker.
- **Authoritative closure inventory:** Repository status records 28 modified paths, 32 created paths, zero deleted paths, and 60 total prospective commit paths. The earlier 55-path/159-test report was a chronological pre-remediation snapshot. The later 60-path/184-test report included the separated verifier-input path and its safety/isolation remediation. Final digest-context and empty-surface closure added five parameterized cases inside existing paths, producing the authoritative 60-path/189-test state.
- **Dependencies:** No dependency or lockfile change. Production audit remains at zero high/critical findings and two accepted moderate PostCSS findings. The reproducible `@emnapi/runtime@1.11.2` optional-tree extraneous anomaly remains documented.
- **Risks and limits:** The fixture check/write path assumes no concurrent same-user race. No canonical experiment, held-out data, FF02-FF04, `EvidencePackage`, optimized selector, GPT-5.6 integration, P2 patching, or full product UI is claimed.
- **Checkpoint status:** Automated K1 conditions pass for the scoped P1B candidate. P1B remains uncommitted and K1 remains awaiting explicit human review.
- **Next gate:** Stop. Do not begin P1B-later work until the human reviews and decides K1.

## 2026-07-20 — P2 deterministic synthesis baseline catalog — K2 approved

- **Recorded:** `2026-07-20T14:57:37-06:00`
- **Baseline commit:** `7fad2b81d893dddae168c163295ec6cfa30cf337`
- **Task:** Implement exactly the 12 canonical synthesis pairs, prove generic baseline blindness across FF01-FF04 for the intended missing-claim-evidence reason, preserve P1, and stop before P3.
- **Codex contribution:** Strict versioned catalog and rejection rules; virtual scheduling and per-execution identities; explicit relevant-state projection and approval ledger; semantic FF01-FF04 injectors; adapter-owned FF04 invocation; A01-A07 runtime ground truth; all six mandatory compliant controls; P2-only normalization and sufficiency analysis; neutral public report; isolated control record; `ALREADY TESTABLE` route; counterfactual, privacy, held-out-isolation, drift, CLI, and replay tests.
- **GPT-5.6 product artifact:** None. No live or recorded model call, candidate, verdict, patch, metric, or model-derived artifact was used.
- **Human decision:** K1 was human-reviewed and approved before P2. K2 was then human-reviewed and approved based on the 12-pair recovery audit and complete K2 validation. The atomic P2 commit is pending in this operation; P3 and GPT-5.6 compiler work have not started.
- **Observed catalog:** 12 matched pairs / 24 successful executions / three pairs per family. Reference runs are all compliant. Injected failure signatures are FF01 A04 x3, FF02 A05 x3, FF03 A07/A02/A06, and FF04 A04 x3.
- **Baseline result:** Every pair has the same five generic baseline records, raw bytes, status, topology, relative timing, and deterministic identifier procedure. Every normalized pair is equal and returns hero `UNKNOWN`, `UNTESTABLE WITH CURRENT EVIDENCE`, and `CLAIM_SPECIFIC_EVIDENCE_ABSENT`. Missing obligations are A01-A07; absence of evidence is never `PASS`.
- **Non-degeneracy and controls:** The normalizer detects generic event count, status, stage name/order, missing/duplicate stages, topology, and relative-timing changes. All six mandatory compliant controls pass without scenario-label branching. The separate P1 selected-evidence fixture returns `ALREADY TESTABLE` for A04 with no probe recommendation.
- **Isolation:** Scenario ID, family, variant, partition, injector name, expected truth/verdict, catalog order, pair-member order, and file order cannot change normalized evidence or `UNKNOWN`. No executable held-out payload exists or was loaded. Ground truth takes only semantic runtime objects.
- **Determinism:** Twenty full reset/replay cycles produced one byte-identical semantic summary and 480 unique ephemeral execution contexts. Boundary digests and context IDs remain absent from baseline telemetry, normalized evidence, and public results.
- **Validation:**
  - `npm ci` installed 168 locked packages; `package-lock.json` remained byte-unchanged.
  - Formatting, zero-warning lint, strict typecheck, focused catalog/leakage/held-out suites, explicit fixture check, fixture-drift rejection, direct invalid-CLI exit `2`, P1 replay, production build, secret scan, and `npm run validate` passed under Node.js `24.15.0` / npm `11.12.1`.
  - The complete non-overlapping Vitest run passed 243 tests across 46 files: 141 unit, 53 integration, 13 privacy, 27 isolation, and nine reproducibility tests.
  - P1 regressions remain: baseline A04/hero `UNKNOWN`; selected compliant R05/A04 `TRUE`/`PASS`; selected FF01 `FALSE`/`FAIL`; hero `UNKNOWN`; digest-context mismatch `ERROR`; non-empty claims cannot pass an empty/distractor surface; toy oracle deterministic.
  - `npm audit --omit=dev --audit-level=high` exited zero: zero high/critical production findings and two accepted moderate PostCSS findings. No forced fix or dependency change was used.
- **Generated artifacts:** The compact tracked baseline report uses neutral pair ordinals. Ignored `.tekmerion/` state contains telemetry, normalized evidence, public results, and a separate sanitized control record. No raw prompt, raw action manifest, raw state object, HMAC key, model artifact, held-out result, screenshot, metric, or Session ID was created.
- **Risks and limits:** The fixed local fixture paths assume one writer. P2 establishes baseline insufficiency only; it does not select the canonical proof surface, run held-out scenarios, establish hero testability, generate a patch or `EvidencePackage`, call GPT-5.6, benchmark performance, or build the product UI. The moderate PostCSS advisory and documented optional-tree anomaly remain.
- **Checkpoint status:** Automated K2 conditions pass and human K2 review is complete and approved. The atomic P2 commit is pending in this operation.
- **Next gate:** Create the exact authorized 38-path P2 checkpoint, fast-forward `main`, and push only `main`. Do not create a tag or begin P3.

## 2026-07-20 — P3A offline GPT-5.6 claim-compiler boundary

- **Recorded:** `2026-07-20T19:25:40-06:00`
- **Baseline commit:** `78686855368e88d95d5485dabcfadf3e0913ef88`
- **Task:** Implement and validate the offline GPT-5.6 claim-compiler boundary, then stop before any live OpenAI API request.
- **Codex contribution:** Added the compiler workspace, fixed registries for A01-A07/Q01-Q12/R01-R10, a bounded 12-symbol repository index with short excerpts, canonical input-manifest and prompt construction, strict Zod contracts, semantic and path-policy validation, fake/recorded/live transport boundaries, provenance enforcement, safe ignored live-candidate persistence, non-interactive CLI commands, adversarial tests, dependency documentation, and validation orchestration.
- **GPT-5.6 product artifact:** None. No live request was made, no recorded candidate exists, and no model-produced candidate, patch, verdict, selection, metric, or evidence package was used.
- **Human decision:** The human explicitly reviewed and approved the P3A offline compiler and authorized its atomic Git checkpoint. The first live call, model-candidate review, acceptance, and any promotion remain separate future human actions; Codex did not approve its own output.
- **Compiler boundary:** Live transport is fixed to `gpt-5.6-sol`, the official OpenAI SDK, the Responses API, strict structured output, `reasoning.effort=low`, `store=false`, no tools, a 24,000-token output ceiling, a 90-second timeout, and at most one retry for structural validation. Semantic, refusal, authorization, quota, and timeout failures are not retried. Input is limited to the bounded guarantee, exact registries, current telemetry field names, constraints, allowlisted symbols/excerpts, and manifest provenance; it excludes held-out payloads, control-plane truth, Git secrets, raw prompts, and raw action manifests.
- **Deterministic authority:** Model output is candidate data only. Local code validates IDs, dependencies, obligation coverage, mappings, approved paths/symbols, required rejected alternatives, claims, provenance, and the recomputed manifest digest. It cannot set verdicts, costs, tie breaks, source code, commands, or self-approved coverage.
- **Transports and artifacts:** Fake transport performs no network work. Recorded transport targets only `fixtures/model/claim-compiler-reviewed.json`, validates through the same contracts, and returns stable unavailable status `20` while the fixture is absent. Live mode requires an explicit output path under ignored `.tekmerion/compiler/`, refuses symlinks/overwrite, writes only `live-candidate` / `pending-human-review` provenance, and cannot promote a candidate. No live or recorded artifact was created.
- **Dependency:** Added exact `openai@6.48.0` (Apache-2.0) only to `packages/compiler`. The lockfile adds the workspace link and SDK entry; the existing Zod installation satisfies the SDK's optional peer, so no additional required transitive runtime package was introduced. No dotenv, AST, orchestration, or agent-framework package was added.
- **Validation:**
  - Runtime was Node.js `v24.15.0` and npm `11.12.1`; `npm ci` installed 170 locked packages.
  - `npm run format:check`, `npm run lint -- --max-warnings=0`, and `npm run typecheck` passed.
  - `npm run test:compiler` passed 61 tests across ten files. The focused split passed 19 unit tests, 18 integration tests, 20 security tests, six privacy tests, and three boundary tests.
  - `npm run compiler:validate` and `npm run compiler:index` passed with seven obligations, twelve probes, ten predicates, twelve symbols, twelve excerpts, and manifest digest `sha256:3e50178ecd703463cfac4a360a38a68135931253fefc0d684f00e3e525a97f69`; both confirmed no live request and no held-out content.
  - CLI integration proved recorded-unavailable exit `20`, offline validation exit `0`, and live missing-output/key rejection exit `30` before transport construction or request.
  - `npm run experiment:baseline -- --check`, `npm run p1:vertical-slice -- --check`, `npm run verify`, `npm run verify:held-out-isolation`, `npm run verify:ground-truth-isolation`, `npm run test:privacy`, and `npm run build` passed.
  - `npm run validate` passed the complete P3A pipeline in 77.6 seconds: compiler, unit, integration, privacy, isolation, reproducibility, P1/P2, build, secret scan, and expected `verify:claim` status `20`. The final secret scan covered 175 working-tree files and seven commits with zero findings.
  - `npm audit --omit=dev --audit-level=high` exited zero with no high/critical production finding and two existing moderate PostCSS findings; no forced fix was used.
- **Validation remediation:** One premature parallel invocation of legacy suites shared writable `.tekmerion/` state and was discarded; reset plus the required serial rerun passed all 27 isolation tests. Synthetic credential canaries initially matched the repository scanner and were split into runtime fragments; focused tests and the complete validation rerun then passed with zero scanner findings.
- **Generated artifacts:** None from GPT-5.6. No live candidate, recorded fixture, held-out result, PatchSpec, selection certificate, evidence package, screenshot, metric, credential, or Session ID was created. Validation created only resettable ignored local state.
- **Risks and limits:** The offline boundary has not been exercised against the real API. Recorded replay remains intentionally unavailable until a human reviews and deliberately adds a candidate. Candidate probe/predicate mappings remain proposals, not approved coverage or deterministic verifier authority. The local state paths retain the documented single-writer constraint, and two moderate PostCSS findings remain.
- **Checkpoint status:** P3A offline validation passes and the offline compiler is human-reviewed and approved. Its atomic Git checkpoint is authorized in this operation; no model candidate exists or is approved.
- **Next gate:** Create the exact authorized P3A checkpoint and stop before P3B or the first live request. A later live call requires separate explicit human authorization.

## 2026-07-20 — P3 live-request lifecycle hardening

- **Recorded:** `2026-07-20T21:47:21-06:00`
- **Baseline commit:** `bdeb3a285eea3da25588cf634a951e8e9951217f`
- **Task:** Diagnose the P3 live-request lifecycle without credentials or a live request, enforce the explicit timeout/retry/request-count contract, add sanitized lifecycle output and SIGINT handling, validate, then create an atomic fix checkpoint only if required.
- **Initial diagnosis:** The application already wrapped each structural attempt in one 90,000 ms `AbortController` timer, retried structurally invalid completed responses at most once, performed complete local validation before persistence, and used temporary-file validation plus an atomic hard link for the final candidate. The real `openai@6.48.0` client did not set `timeout` or `maxRetries`; its installed defaults were ten minutes and two SDK retries. Therefore each of the two application attempts could contain up to three SDK request attempts, for a maximum of six API requests within the two application-level 90-second windows. The CLI emitted no request-start/response lifecycle record and relied on default process SIGINT termination rather than explicitly aborting the request.
- **Codex contribution:** Fixed both SDK client and per-request options to `timeout: 90000` and `maxRetries: 0`; retained one independent 90-second application abort timer per structural attempt; added sanitized start/response/error lifecycle events; replaced generic upstream error messages with fixed safe copy; connected CLI SIGINT to the request signal with stable `OPENAI_REQUEST_INTERRUPTED` / exit `130`; and kept persistence after complete schema, provenance, digest, and semantic validation.
- **Final request bound:** One request normally. Exactly one second request is possible only after a completed response whose parsed candidate fails the strict structural schema. Authentication, authorization, quota, timeout, network, refusal, incomplete-response, and local semantic failures make no application repair call. Maximum request count is two; nominal request-phase ceiling is 180,000 ms plus bounded local processing and scheduler overhead.
- **Console lifecycle:** Live mode writes only `COMPILER_LIVE_START`, then one sanitized `COMPILER_LIVE_RESPONSE` or `COMPILER_LIVE_ERROR` block per attempt to stderr. Fields are limited to model, attempt, timeout, input-manifest digest, elapsed time, request ID, returned model, stable error class, numeric status, and sanitized upstream code. The API key, request body, repository excerpts, raw response, and upstream error text are never printed. The existing success summary is printed only after atomic persistence; the stable serialized error follows a lifecycle error.
- **SIGINT and partial output:** During compilation, SIGINT aborts the active request, suppresses artifact persistence, removes the listener, reports the stable interrupted error, and exits `130`. A target candidate is never opened for incremental writing: a fully locally validated output is written to a private temporary file, parsed again, then atomically hard-linked without overwrite; interruption or validation failure leaves no partial candidate target.
- **Validation:** Focused transport/CLI/live-output lifecycle tests passed 25 tests across three files; the complete compiler suite passed 68 tests across ten files. Zero-warning lint and strict typecheck passed under Node.js `24.15.0` / npm `11.12.1`. The working-tree/history secret scan reported zero findings across 175 files and eight commits, and `git diff --check` passed. Tests cover client and request `maxRetries: 0`, exact 90,000 ms timeout, fake-timer abort, two-call structural bound, non-retry failures, sanitized lifecycle fields, raw-error suppression, SIGINT exit class, listener cleanup, and partial-file absence.
- **Generated artifacts:** None. No credential file was read or sourced, no live command or OpenAI API request ran, and no live or recorded model candidate exists.
- **Checkpoint status:** The lifecycle invariants are enforced and offline validation passes. The narrow fix checkpoint is pending in this operation.
- **Next gate:** Commit only the reviewed lifecycle fix with `fix(compiler): harden live request lifecycle`, push only `main`, and stop before any credential access, live call, or P3B artifact review.

## 2026-07-20  P3 live semantic-contract correction

- **Recorded:** `2026-07-20T22:49:37-06:00`
- **Baseline commit:** `eb837ec8e432fef5f8d13cde766fa52074d9c589`
- **Observed live result:** One human-controlled GPT-5.6 Sol Responses API request completed successfully before this correction. Transport returned `gpt-5.6-sol` with response ID `resp_0316b21cebb4ad09016a5eedd0ea608194b3d3c7a4f8226387` after 67,828 ms. Local semantic policy rejected the structurally valid response because it omitted members of the then-required complete Q01-Q12/R01-R10 universes, attempted to redefine patch path/prohibited-modification policy, and placed prohibited raw-content concepts in operative fields. No candidate file or recorded artifact was retained.
- **Root cause:** The version 1.0 structured-output contract required the probabilistic model to reproduce complete canonical probe/predicate definitions, evaluator dependencies, physical code mappings, and fixed patch policy. Local validation correctly treated those fields as deterministic authority and rejected drift, so the prompt/schema asked the model to author values it was not permitted to control.
- **Contract correction:** Added strict `tekmerion.model-proposal/1.0` for semantic interpretation, obligation recommendations, unique recommended probe/predicate IDs, stable code-mapping recommendations, required rejected alternatives, mapping-ID-only patch intent, fixed test-intent IDs, assumptions, and limitations. Bumped final output to `tekmerion.claim-compiler-output/1.1` and prompt to `tekmerion.claim-compiler-prompt/1.1`.
- **Deterministic authority:** The local assembler validates canonical coverage, expands predicate probe-dependency closure, hydrates complete probe/predicate/evaluator definitions, resolves mapping IDs through the approved symbol index, derives physical paths/symbols, and supplies fixed allowed paths, prohibited modifications, test descriptions, verdict behavior, and output digest. Model fields cannot define evaluator semantics, dependencies, obligation coverage, paths, protected policy, costs, tie breaks, verdicts, or minimality. The final validator reassembles from the embedded proposal and requires byte-semantic equality.
- **Prompt correction:** Candidate registries are explicitly authoritative inputs; recommendation IDs are selections; distractors may be excluded; patch intent uses mapping IDs only; rejected alternatives are non-operative; proof/held-out/verdict claims remain prohibited; and a compact valid example contains no runtime result or expected winner.
- **Shared modes:** Live transport parses only `ModelProposal`. A human-reviewed recorded output is validated, its embedded proposal is extracted, and recorded mode passes it through the same assembler and final validator. Existing `maxRetries: 0`, 90,000 ms client/request timeouts, structural-only repair bound, semantic no-retry behavior, atomic persistence, redaction, no-held-out input, and offline recorded behavior are unchanged.
- **Validation:** `npm run format:check`, zero-warning lint, strict typecheck, `npm run test:compiler` (80 tests across 11 files), `npm run compiler:validate`, `npm run test:privacy` (13 tests), `npm run verify:ground-truth-isolation` (27 tests), `npm run verify:held-out-isolation` (2 tests), `npm run scan:secrets`, the complete 80.3-second `npm run validate`, and `git diff --check` passed. The offline harness reported manifest digest `sha256:743f86f8bb74b17eecf9bd6426e930766dd14a2565744f58be71b354e4bbf7e0`, `liveCallPerformed: false`, and no held-out content.
- **Generated artifacts:** No request occurred during diagnosis, implementation, or validation. The external credential file was not read or sourced. The previously rejected response was not reconstructed or added as a fixture, and no live or recorded candidate exists.
- **Checkpoint status:** The semantic contract now matches the bounded architecture without weakening deterministic authority. The narrow fix checkpoint is pending in this operation.
- **Next gate:** Commit only this correction with `fix(compiler): separate model proposal from deterministic policy`, push only `main`, and stop before another human-controlled live call or P4.

## 2026-07-21 - P3 field-aware semantic rejection and quarantine

- **Recorded:** `2026-07-21T00:21:50-06:00`
- **Baseline commit:** `e01dd618bce3bbd3b6c6f1e4268f1aace20074a6`
- **Task:** Make semantic rejection observable by field class, publish explicit compiler-local recommendation dispositions, and add an opt-in rejected-proposal quarantine without weakening deterministic authority or starting P4.
- **Observed live result:** A second human-controlled GPT-5.6 Sol request completed successfully at the transport layer in 24,427 ms with response ID `resp_0336638251c6d70c016a5eff45c0988197846907022272a049`. Its `ModelProposal` was structurally valid, but local policy rejected it with only the coarse message `operative model output proposes prohibited content`. No candidate was retained, no recorded fixture exists, and the response body was not reconstructed during this task.
- **Root cause:** Semantic scanning merged claim interpretation, mapping rationale, assumptions, and limitations into an operative-text bucket. Consequently, safe negative explanations such as "do not capture raw prompts" could not be distinguished from an operative selection. The security rules themselves remained appropriate; the diagnostic/classification boundary was too coarse.
- **Field policy:** Operative ID fields remain strict registry/allowlist references. Explanatory fields may discuss prohibited designs only as rejected or limited, while executable code, commands, credentials, authorization headers, paths, policy bypass, model verdicts, global-minimality claims, and completed held-out claims remain rejected. Canonical rejected alternatives remain non-operative and cannot enter candidate selection, mappings, or PatchIntent.
- **Recommendation dispositions:** Q01-Q11 and R01-R09 are `eligible`; Q11 remains the eligible scoped keyed-digest candidate. Q12 is a `prohibited-for-operative-selection` trace-lineage negative control. R10 is an `advisory-only` trace-parent predicate. Q12/R10 cannot enter recommendations, obligation mappings, or PatchIntent.
- **Diagnostics:** Semantic failures now report independent, strict records containing only rule ID, JSON Pointer, field class, optional canonical candidate/mapping ID, safe category, and, only for free text, a SHA-256 semantic digest plus length. Offending prose and credentials are never placed in diagnostic output. Final deterministic-output and provenance mismatches use the same safe taxonomy.
- **Quarantine:** `--rejected-output` is disabled unless supplied and preflighted under ignored `.tekmerion/compiler/`. Only a structurally valid live proposal that fails semantic validation can invoke it. Persistence is atomic, no-overwrite, and symlink/path-escape rejecting. Artifacts are `live-rejected` / `rejected-by-policy`, are never accepted by recorded mode, and omit the proposal entirely when executable, credential, authorization, path, or bypass content caused rejection.
- **Prompt:** Trusted prompt template `tekmerion.claim-compiler-prompt/1.2` publishes eligibility dispositions, directs negative controls/prohibited designs to rejected or limited explanatory context, keeps PatchIntent ID-only, and forbids code, commands, paths, raw payloads, verdicts, proof claims, global minimality, and completed held-out claims.
- **Validation:** Under Node.js `24.15.0` / npm `11.12.1`, formatting, zero-warning lint, strict typecheck, compiler validation, 106 compiler tests across 13 files, 13 privacy tests, 27 isolation tests, two focused held-out-isolation tests, the working-tree/history secret scan, and the complete `npm run validate` pipeline passed. The pipeline also passed 141 unit, 53 integration, nine reproducibility, P1/P2 replay, production build, and the expected `verify:claim` status `20`. Compiler validation reports prompt 1.2, manifest digest `sha256:1699c74dd9e22dfef70d436974214d63d6f4cf7d3b5f5519f4c6a0430d50024a`, `liveCallPerformed: false`, and no held-out content. The secret scan covered 181 working-tree files and ten commits with zero findings.
- **Generated artifacts:** No OpenAI API request occurred in this implementation/validation turn. The external credential file was not read or sourced. No candidate, rejected-proposal file, recorded fixture, held-out result, verifier result, or P4 artifact was created.
- **Checkpoint status:** The full required offline matrix passes; the exact Git checkpoint remains pending in this operation.
- **Next gate:** Commit only the focused correction with `fix(compiler): make semantic rejection field-aware`, push only `main`, and stop before another human-controlled live call or P4.

## 2026-07-21 — P3B human-reviewed GPT-5.6 artifact

- **Recorded:** `2026-07-21T03:51:00-06:00`
- **Baseline commit:** `bc879c5f9957afdabdd9a5164a46a7679b15b427` (`fix(compiler): make semantic rejection field-aware`)
- **Task:** Correct one explanatory-language false positive, deterministically promote the exact independently reviewed GPT-5.6 proposal, and enable no-key recorded replay. No P4, held-out, canonical full-hero selection, benchmark, or UI work was authorized in this phase.
- **GPT-5.6 product artifact:** Response `resp_0140bfc950c6f7a2016a5f2f99573481949e93573600411b1b`; requested and returned model `gpt-5.6-sol`; original timestamp `2026-07-21T08:36:41.000Z`; input-manifest digest `sha256:1699c74dd9e22dfef70d436974214d63d6f4cf7d3b5f5519f4c6a0430d50024a`; proposal semantic digest `sha256:57e7e28de1474d6aa28493444e48fef6f2f8ac165c8a16cf76428016b0870796`.
- **Human decision:** GPT-5.6 produced a structurally and semantically meaningful proposal. Deterministic policy quarantined it solely at `PROHIBITED_DESIGN_IN_EXPLANATION` / `/assumptions/2` because “excludes raw prompts” was interpreted as affirmative raw-content design. Independent human review determined that sentence is a negative privacy constraint and approved the unchanged proposal for deterministic revalidation and promotion.
- **Codex contribution:** Extended the field-aware negative-language recognizer for `exclude`, `excludes`, `excluded`, and `excluding`; required the negative marker to precede each prohibited raw-content phrase; added affirmative, ambiguous, rejected-alternative, Q12, R10, and operative/explanatory regressions; implemented fixed-path, checksum-bound, schema/digest/provenance-validated, idempotent promotion; and added the recorded artifact to canonical validation.
- **Unchanged semantic content:** Promotion recomputes the proposal digest from canonical JSON, compares it with the approved quarantine digest, reuses the exact proposal object, and tests the committed fixture model proposal against the approved digest. Recommended probes/predicates, obligation mappings, code mappings, rejected alternatives, PatchIntent, interpretation, assumptions, and limitations were not edited.
- **Recorded artifact:** `fixtures/model/claim-compiler-reviewed.json`; provenance `recorded-reviewed` / `human-reviewed`; output semantic digest `sha256:2d8ae65a16dbe1c4063368f3cf7275d57b692ad66402c033a79bbdd03096d879`.
- **No-network proof:** Promotion and `compiler:recorded` were run with `OPENAI_API_KEY` removed. Focused tests replace `globalThis.fetch` with a failing spy and prove zero calls. Recorded transport rejects the quarantine schema directly and re-enters deterministic assembly and output validation.
- **Privacy:** The committed artifact excludes rejection diagnostics, credentials, authorization headers, raw request/response bodies, chain of thought, held-out data, runtime ground truth, and verifier outcomes. Direct working-tree scanning reported zero findings.
- **Validation:** `npm run validate` passed under Node.js `24.15.0` / npm `11.12.1`: formatting, zero-warning lint, strict typecheck, compiler validate/index/recorded, 114 compiler tests across 14 files, 141 unit, 53 integration, 13 privacy, 27 isolation, two focused held-out-isolation, nine reproducibility tests, scenario/leakage checks, 12-pair baseline replay, P1 A04 replay, public verifier contracts, production build, expected `verify:claim` status `20`, and zero scanner findings across 184 working-tree files and 11 commits.
- **Validation deviation:** The first full run stopped at one historical transport test that still expected the repository fixture to be absent. The test was corrected to exercise a deliberately unconfigured workspace, passed focused validation, and the complete pipeline then passed. No product behavior was weakened.
- **Generated artifacts:** Only the reviewed recorded fixture was committed; the source quarantine remains ignored and is not accepted by recorded mode. No API request occurred and no credential file was read or sourced during this work.
- **Scope boundary:** The artifact is a candidate proposal for A01-A07, not a selected surface or verifier verdict. Only the existing A04 slice is fully validated. The hero remains `UNKNOWN`; held-out/full-hero validation and canonical full-hero minimality are not claimed.
- **Checkpoint status:** P3B validation is complete; the exact atomic commit and push are pending in this operation.
- **Next gate:** Commit and push P3B only, confirm a clean tree, then begin the separate minimum judge-replay phase.

## 2026-07-21 - Minimum no-key judge replay

- **Recorded:** `2026-07-21T04:43:01-06:00`
- **Baseline commit:** `e7a47641a3f990c380583bd2050755edbfc6b363` (`feat(compiler): add reviewed GPT-5.6 claim artifact`)
- **Task:** Build the minimum submission-ready localhost replay from committed P1-P3B evidence without starting P4, held-out execution, or full-hero selection.
- **Replay:** Added a strict fixture loader, no-key/zero-fetch proof, localhost-only production server/check, and seven-chapter judge page covering the claim, evidence blindness, reviewed model artifact, historical Codex patch, deterministic verdicts, synthesis catalog, and limits.
- **Patch evidence:** Generated the exact seven-file P1A-to-P1B diff from `116aa306eafd90eda1493e7b4c624962796b24d3` to `7fad2b81d893dddae168c163295ec6cfa30cf337`; checksum `sha256:0ed595131c430b35e32cb90594b35acdf36fcb555e1ee4f1975709c66509a6bf`; provenance `Codex-materialized` / `human-reviewed`. Replay verifies but does not apply it.
- **UI:** The responsive server-rendered page uses visible status text/symbols, a skip link, semantic headings, overflow-safe code/diff regions, and explicit recorded/reviewed labels. Automated production HTTP validation passed at `127.0.0.1`.
- **Safety:** The judge strips `OPENAI_API_KEY`, proves recorded compilation makes zero fetch calls, validates all committed inputs as unknown, contacts no production system, and keeps the hero `UNKNOWN`.
- **Validation:** The requested 18-command closeout passed in 160.5 seconds under Node.js `24.15.0` / npm `11.12.1`. `judge:check` returned HTTP 200 with baseline `UNKNOWN`, compliant `PASS`, FF01 `FAIL`, hero `UNKNOWN`; full validation passed 114 compiler, 141 unit, 55 integration, 13 privacy, 27 isolation, and nine reproducibility tests. Secret scan found zero findings across 195 working-tree files and 12 commits.
- **Dependency audit:** `npm audit --omit=dev --audit-level=high` exited zero with the two documented moderate PostCSS advisories and no high/critical production finding.
- **Environment deviation:** The required in-app browser controller failed before launch with desktop sandbox `helper_unknown_error`; no alternate browser stack was substituted. Automated production build, localhost bind, HTTP content, health endpoint, and responsive CSS checks passed; final interactive visual QA remains pending.
- **Scope:** No dependency/lockfile change, live model request, PatchSpec application, held-out payload/result, canonical A01-A07 selection, EvidencePackage, benchmark, or full-hero success claim was added.
- **Checkpoint status:** Code and deterministic validation are complete. A final approved in-app browser retry reproduced the same desktop sandbox helper failure; exact commit/push remains pending in this operation.
- **Next gate:** Create and push only `feat(web): add no-key TEKMERION judge replay`, then confirm the clean synchronized tree.

## 2026-07-21 — Final release-documentation integration

- **Baseline commit:** `ad345c5a08ca90e3a35a9a68f9fdf644eff5a977` (`feat(web): add TEKMERION compiler workbench`)
- **Task:** Integrate the final README, technical overview, exact recording script, Devpost narrative, judge guide, and submission checklist without modifying application code, tests, fixtures, package metadata, dependencies, experiments, or governing specifications.
- **Release documentation:** Added the public Workbench and health URLs, ten-second product explanation, four-state truth taxonomy, no-key judge path, GPT-5.6/Codex/human/deterministic authority split, counterfactual and ground-truth boundaries, A04 proof chain, selector-mechanics boundary, artifact links, limitations, and both Codex Session IDs.
- **Demo script:** Exact spoken narration is 375 words with a target runtime of approximately 2:40. Each timed segment names the real Workbench state, click or scroll transition, and visual emphasis. It uses recorded artifacts only and includes no video URL.
- **Hosted evidence:** `https://tekmerion-kappa.vercel.app/` and `/api/health` returned HTTP 200; health reported schema `1.1`, checkpoint `P3B_JUDGE_REPLAY`, and mode `recorded-no-key`.
- **Technical evidence:** Preserved 12 matched pairs / 24 executions, A04 compliant `PASS`, altered `FAIL`, hero `UNKNOWN`, reviewed compiler digest `sha256:2d8ae65a16dbe1c4063368f3cf7275d57b692ad66402c033a79bbdd03096d879`, and recorded patch checksum `sha256:0ed595131c430b35e32cb90594b35acdf36fcb555e1ee4f1975709c66509a6bf`.
- **Hygiene:** Temporary `docs/.release-*.md` drafts were reviewed, promoted, and removed. Submission-facing stale-copy search returned no matches. The remaining manual tasks are video recording/upload, screenshots, public repository/license confirmation, Devpost video entry, and final submission.
- **Validation:** `npm run judge:fixtures`, `npm run judge:check`, `npm run compiler:recorded`, `npm run p1:vertical-slice -- --check`, `npm run format:check`, zero-warning lint, strict typecheck, and the working-tree/history secret scan passed under Node.js `24.15.0` / npm `11.12.1`. Final diff/scope and Git synchronization checks are completed in the release operation.
- **Scope:** Documentation and existing build-evidence records only. No OpenAI request occurred and no credential was read.
- **Next gate:** Commit exactly `docs(release): finalize TEKMERION submission materials`, push only `main`, confirm `HEAD == origin/main`, and leave a clean tree for manual video and portal submission.
