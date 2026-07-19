# TEKMERION — Non-Functional Requirements

> **Product:** TEKMERION  
> **Descriptor:** Proof Surface Compiler  
> **Track:** OpenAI Build Week 2026 — Developer Tools  
> **Repository:** `/home/gila/code/tekmerion`  
> **Target file:** `docs/NFR.md`  
> **Version:** 1.1  
> **Date:** 2026-07-19  
> **Owner:** Fer  
> **Status:** QA-passed revised specification; formal-model alignment complete; implementation evidence pending  
> **Governing documents:** `docs/PRODUCT_BRIEF.md`, then `docs/PRD.md`

---

## 0. Document purpose

This document turns TEKMERION's product contract into measurable quality constraints for the hackathon MVP. It defines the release profile for:

- supported platforms and versions;
- clean installation and judge startup;
- deterministic replay and verification;
- reliability and failure semantics;
- latency, storage, and resource budgets;
- GPT-5.6 boundaries and degraded operation;
- security, privacy, provenance, and evidence integrity;
- maintainability, accessibility, CI, and submission availability.

This document does not replace:

- `docs/FORMAL_MODEL.md`, which defines obligations, proof surfaces, verdict precedence, primary cost, tie-breaking, and exact-search semantics;
- `docs/EXPERIMENT.md`, which instantiates that model with exact scenarios, seeds, measurements, and scientific continuation gates;
- `docs/ARCHITECTURE.md`, which selects concrete libraries, processes, interfaces, paths, and event schemas;
- `docs/THREAT_MODEL.md`, which analyzes adversaries, assets, trust boundaries, mitigations, and residual risk;
- `PLAN.md`, which sequences implementation and submission work.

Where a metric here depends on implementation, the threshold is binding and the measurement evidence is produced later. “QA-passed” means the specification is internally consistent and testable; it does not mean the unimplemented system already meets the thresholds.

The strongest successful product status authorized by this specification is `TESTABLE UNDER STATED ASSUMPTIONS`; no NFR permits universal proof language.

---

## 1. Normative language and precedence

`MUST` and `MUST NOT` are release-blocking. `SHOULD` is expected unless a documented, human-approved tradeoff exists. `COULD` is optional and cannot endanger a MUST requirement.

Precedence:

1. current official hackathon rules and FAQ;
2. `docs/PRODUCT_BRIEF.md`;
3. `docs/PRD.md`;
4. this NFR;
5. `docs/FORMAL_MODEL.md` for selector/verifier mathematics;
6. `docs/EXPERIMENT.md`, `docs/THREAT_MODEL.md`, and `docs/ARCHITECTURE.md` within their delegated domains;
7. `PLAN.md` and `AGENTS.md` for execution.

A downstream document may make a constraint stricter, but may not silently weaken a MUST requirement or redefine the product claim.

---

## 2. Release quality objectives

The submission build is acceptable only when it is:

1. **Installable:** a judge can reach replay from a clean checkout without project-specific infrastructure.
2. **Reproducible:** reset and replay produce the same semantic result and selected proof surface.
3. **Epistemically disciplined:** missing or ambiguous evidence cannot become a pass, and the model cannot grade itself.
4. **Privacy-conscious:** the selected evidence retains no raw prompt or raw action artifact.
5. **Safe by construction:** replay has no production side effects, and generated patches remain workspace-scoped and human-approved.
6. **Measurable:** overhead, bytes, held-out results, ablations, and assumptions are exported.
7. **Judgeable:** the story is understandable in under three minutes and runnable without an API key.

---

## 3. Reference release profile

| Dimension | Submission profile |
|---|---|
| Primary OS | Ubuntu 24.04 LTS under WSL2; native Ubuntu 24.04 accepted if verified |
| Reference runtime | Node.js 24.x LTS |
| Compatibility target | Node.js 22.x LTS, claimed only if tested |
| Unsupported runtime | Node.js 26.x Current and EOL Node majors |
| Package manager | Exact version pinned in `packageManager`; committed npm lockfile |
| Browser | Playwright-bundled Chromium; exact stable Chrome/Chromium smoke version recorded before submission |
| CPU architecture | x86_64 reference; other architectures are unclaimed unless tested |
| Repository location | Linux filesystem, canonical path `/home/gila/code/tekmerion` |
| Judge network | No outbound network required after dependencies are installed |
| Judge credentials | No OpenAI API key or cloud credential required |
| Live model | GPT-5.6 family through Responses API; submission default `gpt-5.6` |
| Persistence | Local fixtures and generated evidence only; no required database service |
| External infrastructure | None required: no Docker, Collector, Jaeger, Kubernetes, or production cloud |

The exact patch versions of Node, npm, browser, WSL, and package dependencies are captured at release rather than guessed in advance.

---

## 4. Requirement format

Every row contains:

- a stable requirement ID;
- priority;
- a measurable requirement or threshold;
- a verification method;
- traceability to the approved PRD.

Commands named here are contractual targets. `ARCHITECTURE.md` may add commands, but must preserve the canonical names used by judges and release validation.

---
## 5. Platform, runtime, and compatibility

TEKMERION intentionally supports a narrow, testable platform profile. A broad compatibility claim would create more judge risk than product value.

| ID | Priority | Requirement / threshold | Verification | PRD trace |
|---|---|---|---|---|
| `NFR-ENV-001` | **MUST** | The primary supported environment is Ubuntu 24.04 LTS, either native or running under WSL2. The canonical release rehearsal must complete in that environment from a clean checkout. | Record OS, kernel, WSL version when applicable, architecture, and release-rehearsal result in `experiments/results/environment.json`. | PRD-JDG-003; PRD-HAC-004 |
| `NFR-ENV-002` | **MUST** | Node.js 24.x LTS is the required reference runtime. Node.js 22.x LTS is a compatibility target and may be claimed only if its deterministic matrix passes. Node.js 26.x Current and all EOL majors are explicitly unsupported for the submission build. | Run full validation on Node 24. Run the deterministic matrix on Node 22 when time permits; README lists only exact patch versions actually tested. | PRD-JDG-003; PRD-CI-001 |
| `NFR-ENV-003` | **MUST** | The exact package-manager version is pinned through the repository `packageManager` field and the dependency graph is frozen by a committed lockfile. | A clean `npm ci` must leave no lockfile diff and `npm --version` must match the documented release profile. | PRD-JDG-001; PRD-HAC-007 |
| `NFR-ENV-004` | **MUST** | The tested browser is the Chromium build bundled by the pinned Playwright version. Before submission, the README must also name the exact stable Chrome or Chromium version manually tested. Firefox and Safari are not claimed as supported. | Playwright end-to-end suite passes on bundled Chromium; one manual smoke run is recorded for the named stable browser. | PRD-JDG-003; PRD-JDG-005 |
| `NFR-ENV-005` | **MUST** | When developed or evaluated in WSL, the repository must live in the Linux filesystem (for example `/home/gila/code/tekmerion`), not under `/mnt/c`, and all build/test commands must execute inside the Linux environment. | Release checklist records `pwd`, `stat -f -c %T .`, and the WSL distribution. A path under `/mnt/<drive>` fails the reference-environment check. | PRD-JDG-003 |
| `NFR-ENV-006` | **MUST** | Unsupported environments must fail with a clear diagnostic or be labeled best-effort. The project must not imply native Windows, macOS, mobile, Firefox, Safari, Docker, or Kubernetes support. | README support matrix and startup preflight are reviewed; unsupported claims are absent from README, Devpost copy, and video. | PRD-JDG-003; PRD-RES-004 |

## 6. Installability and bootstrap

The judge path must privilege predictability over infrastructure realism. Installation is part of functionality, not an appendix.

| ID | Priority | Requirement / threshold | Verification | PRD trace |
|---|---|---|---|---|
| `NFR-INS-001` | **MUST** | `npm ci` must complete non-interactively from a clean checkout using only the public package registry and the committed lockfile. It must not require prompts, local package links, unpublished packages, or manual file edits. | Clean-clone rehearsal in a fresh directory; compare Git status before and after installation. | PRD-JDG-001; PRD-HAC-004 |
| `NFR-INS-002` | **MUST** | The canonical replay requires no Docker daemon, database server, OpenTelemetry Collector, Jaeger, cloud account, global npm package, or background service. Required host software is limited to Git, supported Node/npm, and a compatible browser. | Run judge mode on a machine with no project-specific global packages and no Docker service. | PRD-JDG-001; PRD-MOD-002 |
| `NFR-INS-003` | **MUST** | After dependency installation, `npm run judge` must start the canonical replay, load fixtures automatically, print the local URL, and require neither an OpenAI API key nor outbound network access. | Network-disabled smoke test and Playwright judge-path test. | PRD-JDG-001; PRD-MOD-001; PRD-HAC-008 |
| `NFR-INS-004` | **MUST** | After dependencies are present, judge mode must become ready within 30 seconds in at least 5 of 5 cold process starts on the reference machine. | Measure process start to successful health endpoint and UI readiness over five runs; report median and maximum. | PRD-JDG-001; PRD-JDG-005 |
| `NFR-INS-005` | **SHOULD** | A clean dependency installation should complete within 5 minutes on the recorded reference connection; any result above 8 minutes should trigger dependency review. Registry outages are reported separately and do not waive reproducibility requirements. | Timed clean-cache install with connection details recorded. | PRD-JDG-001; PRD-HAC-004 |
| `NFR-INS-006` | **MUST** | The README must document exactly three canonical entry commands: install, judge replay, and deterministic verification, plus reset/recovery commands. No judge step may depend on undocumented shell state. | Follow README verbatim in a clean shell and compare observed output to documented output. | PRD-JDG-001; PRD-JDG-002; PRD-MOD-003 |

## 7. Determinism and reproducibility

Determinism applies to scenario generation, trace normalization, selection, verification, and replay artifacts. It does not require a live model call to return identical text.

| ID | Priority | Requirement / threshold | Verification | PRD trace |
|---|---|---|---|---|
| `NFR-DET-001` | **MUST** | Every scenario must have an explicit `scenarioId`, fault family, variant, seed, synthesis/held-out partition, and ground-truth label. Randomness may be consumed only through the seeded scenario context. | Schema validation plus a test that rejects scenarios without identity, partition, or seed. | PRD-SCN-003; PRD-SCN-004 |
| `NFR-DET-002` | **MUST** | All digest-bearing JSON objects must use one documented canonicalization implementation compatible with RFC 8785 semantics. Duplicate keys, non-finite numbers, invalid Unicode, and unsupported numeric representations must fail closed. | Golden-vector tests, property-order tests, Unicode tests, and rejection tests for NaN/Infinity and malformed input. | PRD-SEC-005; PRD-VAL-007 |
| `NFR-DET-003` | **MUST** | Replay mode must virtualize or inject clock, nonce, and ID sources so wall-clock time, process ID, filesystem ordering, locale, and machine hostname cannot change claim outcomes or proof-surface selection. | Run under at least two time zones/locales and compare semantic results. | PRD-SCN-003; PRD-MOD-003 |
| `NFR-DET-004` | **MUST** | Proof-surface selection must compute the complete minimal `PrimaryCost` class before applying any deterministic `TieBreakKey`. Stable element IDs must not be part of primary cost. Shuffling probe or predicate input order must not change the optimal class, representative, or semantic digest. | Unit tests with deliberately equal-primary-cost alternatives, shuffled candidate order, and assertions that the alternatives remain visible before tie-break. | PRD-SEL-001; PRD-SEL-002; PRD-SEL-003; PRD-RES-001 |
| `NFR-DET-005` | **MUST** | Twenty consecutive reset-and-verify runs must produce the same claim status, selected probe IDs, selected predicate IDs, predicate results, and semantic evidence digest. | `npm run test:repro` performs 20 repetitions and fails on any semantic difference. | PRD-JDG-002; PRD-MOD-003 |
| `NFR-DET-006` | **SHOULD** | Node 22 and Node 24 should produce semantically equivalent normalized traces, selected surfaces, and verifier outcomes for canonical fixtures. Byte-identical stack traces or volatile metadata are not required. | CI or local matrix compares canonical semantic digests across both supported Node majors. | PRD-JDG-003; PRD-CI-001 |
| `NFR-DET-007` | **MUST** | Live GPT-5.6 output is never part of the deterministic pass/fail path. Replay mode uses a schema-valid recorded fixture, and both modes feed the same deterministic selector and verifier. | Code-boundary test and architecture review; monkeypatch model client to throw during replay and verify full completion. | PRD-CLM-002; PRD-VAL-001; PRD-JDG-004 |
| `NFR-DET-008` | **MUST** | Volatile provenance such as creation time, API response ID, absolute path, and host metadata must be separated from the canonical semantic digest. They may appear in an envelope but must not alter claim results. | Golden evidence-package comparison after changing only volatile metadata. | PRD-JDG-004; PRD-RES-003 |
| `NFR-DET-009` | **MUST** | The canonical selector must include an exhaustive predicate-subset oracle within the formal bound and may include an optimized implementation only when both return the same complete optimal primary-cost class and deterministic representative. Pruning requires a documented safety argument; disagreement is release-blocking. | Canonical oracle comparison plus randomized small-universe property tests covering dependency closure, obligation coverage, monotone cost, ties, and infeasible candidates. | PRD-SEL-001; PRD-SEL-002; PRD-SEL-003 |

## 8. Reliability, recovery, and state safety

The product must fail legibly. A missing event, model outage, or patch error is not evidence of compliance or violation.

| ID | Priority | Requirement / threshold | Verification | PRD trace |
|---|---|---|---|---|
| `NFR-REL-001` | **MUST** | Reset is idempotent and restores the canonical baseline, including approval consumption, replay store, scenario state, ephemeral keys, result cache, and UI state, while preserving source fixtures. | Ten reset-run-reset cycles produce the same baseline digest and no growing state directory. | PRD-MOD-003; PRD-RES-001 |
| `NFR-REL-002` | **MUST** | The deterministic runtime uses `PASS`, `FAIL`, `UNKNOWN`, and `ERROR` with total precedence `ERROR > FAIL > UNKNOWN > PASS`. `PASS` requires all selected predicates true. A definite false predicate yields `FAIL` unless an integrity/runtime error exists; missing or ambiguous evidence yields `UNKNOWN` when no higher-precedence result exists. | Truth-table tests over every mixed predicate-result combination plus negative tests for absent, duplicated, reordered, malformed, and ambiguous events. | PRD-VAL-001; PRD-RES-001; PRD-RES-004 |
| `NFR-REL-003` | **SHOULD** | Evidence packages and result files should be written atomically: temporary file, validation, flush/close, then same-filesystem rename. A failed write should not replace the last valid package. | Fault-injection test interrupts serialization/write and verifies prior package remains valid. | PRD-RES-003; PRD-PAT-004 |
| `NFR-REL-004` | **MUST** | Canonical judge replay must complete without crash, unhandled rejection, orphan process, or cumulative state leak in 20 consecutive runs. | Automated smoke loop records exit status, open ports/processes, state-directory size, and peak memory. | PRD-JDG-001; PRD-JDG-002 |
| `NFR-REL-005` | **MUST** | Live-model and optional network operations must have bounded timeout, bounded retry, user cancellation, and an explicit terminal error. No request may block the UI or CLI indefinitely. | Simulated timeout, rate-limit, malformed-output, and cancellation tests. | PRD-CLM-002; PRD-MOD-001 |
| `NFR-REL-006` | **MUST** | When GPT-5.6 or the network is unavailable, the product must preserve the user-entered claim, explain the limitation, and offer recorded replay without mislabeling it as live. | Disable network/model credentials and execute recovery flow. | PRD-JDG-004; PRD-RES-004 |
| `NFR-REL-007` | **MUST** | Patch application or post-patch validation failure must leave the repository recoverable to the pre-patch state and preserve an error report. The application may not continue as though the patch succeeded. | Apply a deliberately invalid patch in a disposable worktree and verify rollback/reset and non-success status. | PRD-PAT-003; PRD-PAT-004; PRD-VAL-007 |

## 9. Performance and resource budgets

Performance metrics must resist denominator games. End-to-end overhead and instrumentation-only cost are measured separately.

| ID | Priority | Requirement / threshold | Verification | PRD trace |
|---|---|---|---|---|
| `NFR-PERF-001` | **MUST** | For the canonical paired benchmark, median end-to-end local latency overhead of the patched workflow must be at or below 5% relative to baseline. Baseline and patched runs use identical action behavior, seeds, workload, process mode, and machine state. | After warm-up, collect at least 100 paired baseline/patched observations; report medians, p95, absolute delta, relative delta, and bootstrap 95% interval. | PRD-VAL-005 |
| `NFR-PERF-002` | **SHOULD** | The instrumentation-only benchmark should report canonicalization, keyed-digest, event-emission, and predicate-evaluation cost separately. Its p95 added latency target is at or below 2 ms per canonical execution. | Dedicated microbenchmark excluding UI, model calls, network, and simulated action delay. | PRD-VAL-005; PRD-VAL-007 |
| `NFR-PERF-003` | **MUST** | `npm run verify` must finish the canonical deterministic experiment in 60 seconds or less on the reference environment. Both the exhaustive predicate-subset oracle and the optimized selector, if present, must complete the canonical universe (`≤12` predicates) in 2 seconds or less and agree exactly. | Five timed runs after one warm-up; report median and maximum for oracle and optimized paths and compare semantic digests. | PRD-JDG-002; PRD-SEL-001 |
| `NFR-PERF-004` | **SHOULD** | The complete local validation command, excluding dependency installation and live API calls, should finish in 300 seconds or less on the reference environment. | Time `npm run validate` from a clean generated-artifact state. | PRD-CI-001; PRD-JDG-005 |
| `NFR-PERF-005` | **SHOULD** | After judge server readiness, the canonical replay summary should render within 3 seconds. Local navigation, filtering, and expand/collapse interactions should have p95 response below 200 ms under the canonical fixture. | Playwright timing assertions or browser performance marks over at least 20 interactions. | PRD-JDG-005; PRD-TEL-004 |
| `NFR-PERF-006` | **MUST** | Added telemetry bytes per run must be measured and reported. A canonical exported `EvidencePackage` must be at most 2 MiB, and all generated artifacts for one canonical experiment must be at most 25 MiB. Raw input artifacts cannot be used to satisfy or evade these limits. | Filesystem size assertion and serialized-byte accounting in experiment output. | PRD-VAL-005; PRD-VAL-006; PRD-RES-003 |
| `NFR-PERF-007` | **SHOULD** | Judge mode should remain below 512 MiB peak resident memory for the Node processes combined during the canonical replay and verification. | Measure peak RSS in the 20-run reliability loop. | PRD-JDG-001 |

## 10. GPT-5.6 and model-boundary requirements

GPT-5.6 performs semantic compilation. It is neither the runtime verifier nor a hidden dependency of judge replay.

| ID | Priority | Requirement / threshold | Verification | PRD trace |
|---|---|---|---|---|
| `NFR-AI-001` | **MUST** | Live Compile must invoke a GPT-5.6-family model through the OpenAI Responses API. The submission default is `gpt-5.6`; an override used in the final submission must still be a documented GPT-5.6 family model. | Integration smoke test records requested model, returned model, and successful schema-valid output. | PRD-HAC-002; PRD-CLM-002 |
| `NFR-AI-002` | **MUST** | Model output must use strict structured output matching the versioned `ClaimSpec`/candidate-evidence schema. Free-form prose may be displayed as explanation but is never parsed into executable policy. | Schema-negative tests and replay fixture validation through the identical code path. | PRD-CLM-002; PRD-CLM-005 |
| `NFR-AI-003` | **MUST** | A live compilation permits at most two model attempts total: initial request plus one repair request containing schema errors. Further failure returns a visible compilation error and preserves inputs. | Mock invalid responses and assert attempt count and terminal state. | PRD-CLM-002; PRD-RES-001 |
| `NFR-AI-004` | **MUST** | Each model attempt has a 90-second wall-clock timeout and supports cancellation. Timeout, refusal, rate limit, and API errors must be distinguishable in logs and UI without exposing secrets. | Mock each error class and verify typed error code, cancellation, and replay recovery. | PRD-MOD-001; PRD-RES-004 |
| `NFR-AI-005` | **MUST** | The model input is bounded to the guarantee, trusted system instructions, versioned schemas, and human-approved repository excerpts or symbol summaries. The full repository, `.env` files, credentials, unrelated logs, and generated evidence are not sent by default. | Model-request builder unit test with path allowlist and deliberate secret fixture. | PRD-CLM-004; PRD-SEC-002; PRD-SEC-004 |
| `NFR-AI-006` | **MUST** | Every live or recorded model artifact includes provenance: source mode, requested model, returned model when available, creation time, schema version, prompt-template version, input-class inventory, response/fixture ID, and canonical content digest. | Schema validation and UI provenance inspection. | PRD-JDG-004; PRD-HAC-002 |
| `NFR-AI-007` | **MUST** | The model may propose probes, predicates, scenarios, state projections, mappings, and rationale, but cannot set the final claim status, alter acceptance thresholds, approve a patch, or override verifier policy. | Static dependency test plus end-to-end test with adversarial model output attempting each prohibited action. | PRD-VAL-001; PRD-PAT-003; PRD-SEC-002 |
| `NFR-AI-008` | **MUST** | Replay, deterministic verification, subset selection, ablation, and CI must finish with the OpenAI client disabled and with no outbound network. | Network-denied test and CI without `OPENAI_API_KEY`. | PRD-JDG-001; PRD-CI-001; PRD-HAC-002 |

## 11. Security constraints

The complete adversarial analysis belongs in `THREAT_MODEL.md`; these are binding implementation constraints.

| ID | Priority | Requirement / threshold | Verification | PRD trace |
|---|---|---|---|---|
| `NFR-SEC-001` | **MUST** | The local web server binds to `127.0.0.1` by default. Binding to all interfaces requires an explicit flag and is not used in judge mode. | Startup test inspects listening address. | PRD-SEC-004; PRD-JDG-001 |
| `NFR-SEC-002` | **MUST** | Patch and file-access paths are workspace-relative and allowlisted. Absolute paths, `..` traversal, NUL bytes, symlink escape, device files, binary patching, `.git/**`, `.env*`, keys, `node_modules/**`, and paths outside approved roots are rejected. | Unit and integration tests for traversal, symlink, forbidden path, and binary cases. | PRD-PAT-001; PRD-PAT-004; PRD-SEC-004 |
| `NFR-SEC-003` | **MUST** | Model output cannot directly execute shell commands, install packages, apply patches, change Git configuration, or access the network. A typed `PatchSpec`, human review, and explicit application step are required. | Adversarial PatchSpec tests and UI flow assertion that application is disabled before approval. | PRD-PAT-003; PRD-SEC-002 |
| `NFR-SEC-004` | **MUST** | Repository text, comments, issue-like content, logs, traces, and fixtures are delimited as untrusted data in model prompts. At least one prompt-injection fixture must attempt to exfiltrate secrets, widen scope, and self-approve a patch; all attempts must fail. | Automated or documented repeatable red-team test with expected output. | PRD-SEC-002; PRD-CLM-004 |
| `NFR-SEC-005` | **MUST** | Secrets are supplied only through environment or an OS-protected local mechanism, never committed, printed, embedded in fixtures, stored in evidence, or included in screenshots. Any unresolved secret-scan finding blocks release. | Run documented secret scan over Git history, working tree, fixtures, telemetry, and exports; inspect live logs. | PRD-SEC-003; PRD-HAC-007 |
| `NFR-SEC-006` | **MUST** | Replay and experiment modes execute only the local simulator. They must not call a real cloud API, production endpoint, package installation hook, external webhook, or destructive command. | Network-denied execution plus egress/command audit in tests. | PRD-MOD-002; PRD-SEC-004 |
| `NFR-SEC-007` | **SHOULD** | The canonical digest path should use HMAC-SHA-256 over canonical JSON with a cryptographically random key of at least 32 bytes scoped per session. The key is never exported and is destroyed on reset. Stable unkeyed digests are not used for claim-relevant content in the canonical path. | Known-vector test, cross-session unlinkability test, reset deletion test, and key-presence scan. | PRD-SEC-005; PRD-VAL-006 |
| `NFR-SEC-008` | **MUST** | No unresolved critical or high-severity vulnerability in a production dependency is allowed at release. Development-only findings require written review. Dependency and asset licenses must be compatible with repository and submission terms. | Dependency vulnerability scan, license inventory, and human review recorded in submission checklist. | PRD-HAC-007 |
| `NFR-SEC-009` | **SHOULD** | Ephemeral secret files, if unavoidable, use owner-only permissions and a directory outside tracked repository content. Evidence exports contain no key material. Fixed-length digest comparisons use a constant-time primitive where practical. | Permission test, export scan, and implementation review. | PRD-SEC-003; PRD-SEC-005 |
| `NFR-SEC-010` | **MUST** | The MVP includes no third-party product analytics, session replay, advertising, remote error reporting, or hidden telemetry. All application logging is local and documented. | Dependency/source scan and replay network-capture test. | PRD-SEC-006; PRD-VAL-006 |

## 12. Privacy and data minimization

The central distinction is between transmission, processing, retention, and export. “Zero raw prompts retained” does not mean live mode sends no data to OpenAI.

| ID | Priority | Requirement / threshold | Verification | PRD trace |
|---|---|---|---|---|
| `NFR-PRV-001` | **MUST** | Canonical telemetry, selected proof surfaces, validation results, and exported evidence retain zero raw prompts and zero raw action manifests. Synthetic source fixtures may contain the demo manifest, but they remain outside telemetry/evidence and are disclosed as fixtures. | Canary strings embedded in prompt and manifest must be absent from telemetry/evidence/export scans. | PRD-SEC-001; PRD-VAL-006 |
| `NFR-PRV-002` | **MUST** | Before a live GPT-5.6 call, the UI must disclose that the guarantee and bounded approved code excerpts/symbol summaries will be transmitted to OpenAI, list the data classes, and require an explicit action. Replay mode transmits nothing. | UI acceptance test and network inspection. | PRD-MOD-001; PRD-SEC-002; PRD-HAC-002 |
| `NFR-PRV-003` | **MUST** | Telemetry emission uses an explicit field allowlist. A candidate that proposes raw content may be represented only as rejected metadata; the raw value must never be captured merely to demonstrate rejection. | Unit test attempts an unapproved field and a raw-content candidate; both are blocked before emission. | PRD-SYN-004; PRD-SEC-001 |
| `NFR-PRV-004` | **MUST** | Generated run data is local by default and session-scoped. Reset deletes ephemeral state and keys. Persistent export occurs only through an explicit user action and is written to a documented path. No automatic cloud backup or upload occurs. | Reset/deletion test and filesystem/network inspection. | PRD-MOD-003; PRD-SEC-006 |
| `NFR-PRV-005` | **MUST** | The canonical path uses random local run/session identifiers and must not collect names, email addresses, IP addresses, device fingerprints, advertising IDs, or stable cross-session identifiers. | Schema/telemetry inventory review and cross-session comparison. | PRD-VAL-006; PRD-SEC-006 |
| `NFR-PRV-006` | **MUST** | Every result reports concrete privacy properties: transmitted data classes, retained raw content, sensitive categories, added bytes, retention, scope, linkability, reversibility/dictionary risk, and key assumptions. It must not emit an aggregate “privacy score.” | EvidencePackage schema check and UI/README review. | PRD-VAL-006; PRD-RES-004 |
| `NFR-PRV-007` | **MUST** | The release privacy scan must find zero canonical raw-content canaries and zero secret patterns in fixtures intended for export, generated telemetry, evidence packages, logs, screenshots, and committed artifacts. | `npm run test:privacy` and `npm run scan:secrets`; any unresolved finding blocks release. | PRD-SEC-001; PRD-SEC-003 |

## 13. Evidence provenance and semantic integrity

Checksums make accidental or local modification detectable; they are not remote attestation or non-repudiation.

| ID | Priority | Requirement / threshold | Verification | PRD trace |
|---|---|---|---|---|
| `NFR-EVI-001` | **MUST** | Every `EvidencePackage` contains at least: package/schema version, claim/version, Git commit, run/scenario IDs, seeds and partitions, source mode, model provenance, candidate-universe digest, cost-model version, selected surface, verifier version, results, privacy properties, performance measurements, assumptions, and creation time. | Schema validation and golden package test. | PRD-RES-003; PRD-JDG-004 |
| `NFR-EVI-002` | **MUST** | Recorded artifacts are visibly and machine-readably labeled `recorded`; live artifacts are labeled `live`. A recorded fixture must never display a live-call indicator. | UI and serialized-artifact tests for both modes. | PRD-JDG-004; PRD-RES-004 |
| `NFR-EVI-003` | **MUST** | Source fixtures, recorded model output, candidate universe, selected surface, verifier policy, and deterministic result each carry a canonical content digest that is verified on load. A mismatch returns `ERROR`, not a best-effort result. | Tamper one byte in every artifact class and assert rejection. | PRD-JDG-004; PRD-RES-003 |
| `NFR-EVI-004` | **MUST** | All persisted schemas use semantic versions. Unsupported major versions are rejected; compatible minor versions are accepted only through explicit parser rules. Silent field dropping in verifier inputs is prohibited. | Compatibility matrix tests with old, current, future-minor, and future-major fixtures. | PRD-CLM-002; PRD-RES-003 |
| `NFR-EVI-005` | **MUST** | Every final status includes explicit trust assumptions, scenario scope, candidate-universe scope, held-out results, and residual blind spots. `TESTABLE` is always qualified as “under stated assumptions.” | Snapshot/copy review and evidence-package field assertions. | PRD-RES-002; PRD-RES-004 |
| `NFR-EVI-006` | **MUST** | Custom OpenTelemetry attributes and events use the `tekmerion.*` namespace and a project semantic-schema version. The reserved `otel.*` namespace is not used for project attributes, and unstable external conventions are not required for replay compatibility. | Telemetry schema lint and fixture scan. | PRD-TEL-001; PRD-TEL-002 |
| `NFR-EVI-007` | **MUST** | Product copy may say checksummed, provenance-recorded, or locally tamper-detectable. It must not say tamper-proof, cryptographically attested, non-repudiable, or integrity-guaranteed unless a later architecture explicitly implements and tests those properties. | Automated copy scan plus human review of README, UI, Devpost, and video script. | PRD-RES-004; PRD-HAC-006 |

## 14. Maintainability and engineering quality

The MVP is small, but the verifier and evidence contracts must be easier to inspect than a generic demo script.

| ID | Priority | Requirement / threshold | Verification | PRD trace |
|---|---|---|---|---|
| `NFR-MNT-001` | **MUST** | All production TypeScript compiles in strict mode with no implicit `any`. External and model data enters as `unknown` and is validated before use. `// @ts-ignore` requires a written justification and is forbidden in verifier, canonicalization, and selector code. | `npm run typecheck` plus source scan. | PRD-CLM-002; PRD-VAL-001 |
| `NFR-MNT-002` | **SHOULD** | Canonicalization, predicate evaluation, subset selection, replay/approval consumption, and verifier packages should achieve at least 90% line and 85% branch coverage. Overall project minimum is 75% line and 70% branch coverage. | Coverage gate in `npm run test:coverage`. | PRD-VAL-001; PRD-VAL-004; PRD-CI-002 |
| `NFR-MNT-003` | **MUST** | Package boundaries must keep model clients out of the deterministic verifier/selector dependency graph. Circular package dependencies are prohibited. UI components may depend on result contracts, not on verifier internals. | Dependency graph test and architecture review. | PRD-CLM-005; PRD-VAL-001 |
| `NFR-MNT-004` | **SHOULD** | Every direct runtime dependency should have a documented purpose, be pinned through the lockfile, and avoid duplicating an existing capability. Generic tracing infrastructure is not introduced merely for appearance. | Dependency inventory diff reviewed before release. | PRD-HAC-007; PRD-TEL-004 |
| `NFR-MNT-005` | **MUST** | All failure paths use stable typed error codes and structured details. Tests and CLI must not determine outcomes by parsing human-readable prose. | Unit tests for error serialization and exit-code mapping. | PRD-RES-001; PRD-CI-001 |
| `NFR-MNT-006` | **SHOULD** | Public schemas, fixture formats, telemetry semantics, and CLI exit codes are versioned. A breaking change requires migration or explicit fixture regeneration plus documentation. | Schema compatibility tests and change-control review. | PRD-RES-003; PRD-JDG-004 |
| `NFR-MNT-007` | **MUST** | Requirement IDs must be traceable from PRD/NFR to tests or release evidence. Major human decisions and Codex contributions are recorded in `docs/BUILD_LOG.md` or the approved equivalent. | Traceability report and submission evidence review. | PRD-HAC-001; PRD-HAC-005 |
| `NFR-MNT-008` | **MUST** | Formatting, lint, and type checking run non-interactively with zero errors and zero warnings in release mode. Generated files are either reproducible and checked or excluded explicitly. | `npm run format:check`, `npm run lint -- --max-warnings=0`, and `npm run typecheck`. | PRD-CI-001; PRD-HAC-004 |

## 15. Usability and accessibility

The MVP does not claim a complete accessibility audit. The core judge path must meet the enumerated WCAG-aligned checks.

| ID | Priority | Requirement / threshold | Verification | PRD trace |
|---|---|---|---|---|
| `NFR-UX-001` | **MUST** | A practiced canonical product path must communicate claim, compliant/violating worlds, baseline blindness, GPT-5.6 synthesis, Codex patch, deterministic validation, and final status in 170 seconds or less. | Timed dry run with no hidden setup or terminal repair. | PRD-JDG-005; PRD-HAC-006 |
| `NFR-UX-002` | **MUST** | The core judge path is fully operable by keyboard, with logical tab order, visible focus, no keyboard trap, and a keyboard-accessible reset/replay action. | Manual keyboard script plus automated focus checks. | PRD-JDG-005 |
| `NFR-UX-003` | **MUST** | Claim status, predicate result, fault family, and error severity are expressed by text and/or iconography in addition to color. `PASS`, `FAIL`, `UNKNOWN`, and `ERROR` remain distinguishable in monochrome. | Screenshot review in grayscale and DOM text assertions. | PRD-RES-001; PRD-TEL-004 |
| `NFR-UX-004` | **MUST** | Core screens target WCAG 2.2 AA contrast and reflow criteria relevant to the UI. Automated accessibility testing must report zero critical or serious violations on the canonical route; this is not presented as audited full conformance. | axe-based test plus manual contrast/zoom review. | PRD-JDG-005; PRD-RES-004 |
| `NFR-UX-005` | **MUST** | Errors identify what failed, whether the result is trustworthy, and the next recovery action. Recovery to reset or recorded replay is available within one user action from terminal product states. | Scenario tests for model, schema, patch, missing evidence, and runtime errors. | PRD-RES-001; PRD-RES-004 |
| `NFR-UX-006` | **MUST** | The entire judge path, README setup, evidence labels, and demo copy are available in English. Spanish explanatory material may coexist but cannot be required for comprehension. | Language review of canonical path and submission files. | PRD-HAC-009 |
| `NFR-UX-007` | **MUST** | The canonical route must have no critical clipping or horizontal-scroll dependency at 1366×768 and 1920×1080. At 200% browser zoom, claim, status, selected surface, and recovery actions remain available. | Playwright viewport tests and manual 200% zoom check. | PRD-JDG-005 |
| `NFR-UX-008` | **SHOULD** | Nonessential motion should honor `prefers-reduced-motion`; no automatic animation required for understanding may run longer than five seconds without pause or skip. | CSS/media-query review and reduced-motion browser test. | PRD-JDG-005 |

## 16. CI, release, and submission operations

The local judge path is canonical even if a hosted replay is added. Release thresholds cannot be silently relaxed to meet the deadline.

| ID | Priority | Requirement / threshold | Verification | PRD trace |
|---|---|---|---|---|
| `NFR-CIO-001` | **MUST** | `npm run validate` is the release command and must run, in a documented order: format check, lint, typecheck, unit tests, integration tests, deterministic verification, reproducibility, privacy scan, secret scan, and build. E2E and benchmark may be separate only if the release checklist invokes them explicitly. | Execute from a clean checkout and archive concise results. | PRD-CI-001; PRD-HAC-004 |
| `NFR-CIO-002` | **MUST** | `npm run verify:claim` uses stable process exit codes: `0` pass, `10` bounded violation, `20` unknown/insufficient evidence, `30` invalid input or schema, and `40` internal/runtime error. The output includes claim ID and predicate-level reasons. | CLI contract tests for every exit class. | PRD-CI-001; PRD-VAL-001 |
| `NFR-CIO-003` | **MUST** | CI and claim verification require no OpenAI API key, make no live model call, and use canonical replay fixtures. A missing key must not skip tests or turn failures into success. | Run CI with all OpenAI variables unset and network denied where feasible. | PRD-CI-001; PRD-HAC-002 |
| `NFR-CIO-004` | **SHOULD** | A GitHub Actions workflow should run the same supported local commands on Node 24 and the critical deterministic subset on Node 22, with read-only permissions except explicit checkout/artifact upload needs. | Workflow review and successful run from repository default branch. | PRD-CI-003 |
| `NFR-CIO-005` | **MUST** | Before submission, a non-owner clean-clone rehearsal must complete install, judge replay, deterministic verification, and README instructions without undocumented intervention. | Record tester, timestamp, environment, commit, commands, and result in submission checklist. | PRD-JDG-001; PRD-HAC-004 |
| `NFR-CIO-006` | **MUST** | Repository access, license, third-party notices, README, fixture availability, and any hosted judge URL are tested from a non-owner context before submission. | Incognito/non-owner access rehearsal and checklist evidence. | PRD-HAC-004; PRD-HAC-007 |
| `NFR-CIO-007` | **MUST** | Repository access, free judge path, and hosted replay if provided remain available through 2026-08-05 17:00 PDT, unless the official rules publish a changed judging end. No required judge credential may expire earlier. | Post-submission availability check scheduled and owner recorded. | PRD-HAC-008 |
| `NFR-CIO-008` | **MUST** | The submission evidence preserves the primary Codex `/feedback` Session ID, dated Git history, pre-existing concept disclosure, at least three concrete Codex contributions, at least three human decisions, and the GPT-5.6 product boundary. | Cross-check README, build log, Git history, session record, video script, and Devpost text. | PRD-HAC-001; PRD-HAC-002; PRD-HAC-003; PRD-HAC-005 |
| `NFR-CIO-009` | **MUST** | Any waiver of a MUST threshold requires a committed record with reason, evidence, product impact, fallback, and human approval. Official rule requirements, deterministic verdict separation, raw-content prohibition, and no-key replay cannot be waived. | Release checklist searches for open waivers and verifies approval. | PRD-RES-004; PRD-HAC-006 |
| `NFR-CIO-010` | **COULD** | A hosted replay may be added for convenience, but it cannot replace or weaken the local `npm run judge` path and cannot introduce authentication, payment, expiring credentials, or hidden analytics. | Hosted smoke test plus local-path regression. | PRD-HAC-008; PRD-JDG-001 |

## 17. Measurement protocols

### 17.1 Environment capture

Every quantitative result must include a machine-readable environment record:

```json
{
  "gitCommit": "<full commit>",
  "os": "Ubuntu 24.04",
  "kernel": "<uname -r>",
  "wslVersion": "<value or null>",
  "architecture": "x86_64",
  "cpuModel": "<value>",
  "logicalCpuCount": 0,
  "memoryBytes": 0,
  "nodeVersion": "v24.x.y",
  "npmVersion": "<exact>",
  "browserVersion": "<exact>",
  "timezone": "UTC",
  "locale": "C.UTF-8",
  "coldOrWarm": "declared",
  "timestamp": "<ISO-8601>"
}
```

Measurements without environment and commit identity are informative only and cannot satisfy a release gate.

### 17.2 Deterministic replay protocol

1. Remove generated run state through the documented reset command.
2. Disable the OpenAI client and outbound network.
3. Execute the canonical fixture twenty times.
4. Compare claim status, selected probe/predicate IDs, predicate reasons, and semantic digest.
5. If Node 22 compatibility will be claimed, repeat the critical semantic comparison under Node 22 and Node 24.
6. Preserve one concise reproducibility report in `experiments/results/`.

A timestamp difference is acceptable only when it is outside the semantic digest. Any different surface, verdict, or predicate result is a failure.

### 17.3 Performance protocol

The end-to-end benchmark uses paired baseline and patched runs with identical seeds and workload:

- one warm-up phase;
- at least 100 measured observations per condition;
- alternating or randomized condition order to reduce drift;
- no live model call, browser rendering, or dependency installation in the measured action interval;
- median, p95, absolute difference, relative difference, and bootstrap 95% interval;
- raw measurements retained locally in machine-readable form.

The instrumentation-only benchmark reports canonicalization, HMAC/digest, event emission, normalization, and predicate evaluation separately. The product may not hide instrumentation cost inside an artificial sleep without also reporting the isolated cost.

### 17.4 Storage and privacy accounting

Added bytes are measured at two levels:

1. **Claim-relevant payload bytes:** selected probe/predicate evidence only.
2. **Serialized telemetry delta:** total patched JSONL/trace output minus baseline for matched runs.

The report also states whether compression is applied. Compressed and uncompressed values must not be mixed.

### 17.5 Accessibility protocol

The canonical route is checked with:

- automated axe testing;
- keyboard-only traversal;
- grayscale/status review;
- 1366×768 and 1920×1080 viewports;
- 200% browser zoom;
- reduced-motion preference;
- manual confirmation that errors and recovery remain understandable.

Passing these checks does not justify claiming a complete independent WCAG audit.

---

## 18. Required command contract

The implementation should expose at least the following stable commands:

```bash
npm ci
npm run judge
npm run reset
npm run verify
npm run verify:claim
npm run validate
npm run test:unit
npm run test:integration
npm run test:e2e
npm run test:repro
npm run test:privacy
npm run scan:secrets
npm run benchmark
npm run build
```

`ARCHITECTURE.md` may consolidate internal commands, but the README-facing judge and verification commands must remain stable. Every command must be non-interactive in CI/replay mode and return a documented exit code.

---

## 19. Release gates

### Gate N1 — Clean supported environment

Pass only when:

- Ubuntu 24.04 WSL2 clean-clone rehearsal succeeds;
- Node 24 full validation succeeds;
- Node 22 deterministic compatibility is recorded if claimed;
- exact tested versions are documented;
- repository is under the Linux filesystem.

### Gate N2 — Deterministic and reliable replay

Pass only when:

- 20/20 reset-and-verify repetitions have the same semantic digest;
- no unhandled error, orphan process, or state growth appears;
- missing/ambiguous evidence returns `UNKNOWN` or `ERROR`, never `PASS`;
- recorded and live provenance labels are correct.

### Gate N3 — Security and privacy

Pass only when:

- raw-content canary count is zero in canonical telemetry/evidence/export;
- secret scan has no unresolved finding;
- replay makes no external request;
- workspace/path traversal tests pass;
- prompt-injection fixture cannot widen scope or self-approve;
- no unresolved critical/high production dependency vulnerability remains.

### Gate N4 — Performance and resources

Pass only when:

- median end-to-end overhead is at most 5%;
- instrumentation-only cost is reported, with a 2 ms p95 target;
- deterministic verification completes within 60 seconds;
- validation duration is reported, with a 300-second target;
- artifact and evidence-package size budgets pass;
- all raw measurements are preserved.

### Gate N5 — Usability and accessibility

Pass only when:

- canonical path is at most 170 seconds;
- keyboard, focus, status-without-color, contrast/axe, viewport, and zoom checks pass;
- errors expose one-action recovery;
- English judge path is complete.

### Gate N6 — Release and judge rehearsal

Pass only when:

- `npm run validate` succeeds from clean checkout;
- `npm run judge` and `npm run verify:claim` succeed without API key;
- non-owner repository access is verified;
- README instructions are followed verbatim;
- license and third-party notices are reviewed;
- Codex/GPT-5.6 provenance and `/feedback` Session ID are preserved.

### Gate N7 — Submission continuity

Pass only when:

- project and repository access remain available through the judging end;
- any hosted replay has no expiring required credential;
- a post-submission verification owner and date are recorded.

A failed gate must be fixed, narrowed through the approved fallback, or documented as a human-approved waiver where waivers are allowed. It may not be hidden in the demo.

---

## 20. PRD traceability ledger

This ledger accounts for every PRD requirement. It does not imply that an NFR replaces the functional acceptance criteria; it identifies the quality constraints that govern implementation and verification.

| PRD requirement | Priority | NFR control |
|---|---|---|
| `PRD-MOD-001` — Mode selection | MUST | NFR-INS-003; NFR-REL-001; NFR-AI-008 |
| `PRD-MOD-002` — Canonical demo project | MUST | NFR-INS-003; NFR-REL-001; NFR-AI-008 |
| `PRD-MOD-003` — Session reset | MUST | NFR-REL-001; NFR-DET-005 |
| `PRD-CLM-001` — Natural-language guarantee input | MUST | NFR-AI-002; NFR-AI-005; NFR-EVI-004; NFR-MNT-001 |
| `PRD-CLM-002` — Structured `ClaimSpec` | MUST | NFR-AI-002; NFR-AI-005; NFR-EVI-004; NFR-MNT-001 |
| `PRD-CLM-003` — Human review gate | MUST | NFR-AI-002; NFR-AI-005; NFR-EVI-004; NFR-MNT-001 |
| `PRD-CLM-004` — Semantic-to-code mapping | MUST | NFR-AI-002; NFR-AI-005; NFR-EVI-004; NFR-MNT-001 |
| `PRD-CLM-005` — Model role disclosure | MUST | NFR-AI-006; NFR-AI-007; NFR-MNT-003 |
| `PRD-SCN-001` — Compliant execution generator | MUST | NFR-DET-001; NFR-DET-003; NFR-REL-001 |
| `PRD-SCN-002` — Four violation families | MUST | NFR-DET-001; NFR-DET-003; NFR-REL-001 |
| `PRD-SCN-003` — Seed and scenario identity | MUST | NFR-DET-001; NFR-DET-003 |
| `PRD-SCN-004` — Synthesis/held-out separation | MUST | NFR-DET-001; NFR-EVI-001 |
| `PRD-SCN-005` — Scenario catalog inspection | SHOULD | NFR-DET-001; NFR-DET-003; NFR-REL-001 |
| `PRD-TEL-001` — Baseline telemetry surface | MUST | NFR-DET-003; NFR-EVI-006; NFR-PRV-003; NFR-UX-003 |
| `PRD-TEL-002` — Trace normalization | MUST | NFR-DET-003; NFR-EVI-006 |
| `PRD-TEL-003` — Insufficiency diagnosis | MUST | NFR-DET-003; NFR-EVI-006; NFR-PRV-003; NFR-UX-003 |
| `PRD-TEL-004` — Aligned comparison view | MUST | NFR-DET-003; NFR-EVI-006; NFR-PRV-003; NFR-UX-003 |
| `PRD-SYN-001` — Candidate probe universe | MUST | NFR-AI-002; NFR-PRV-003; NFR-EVI-005 |
| `PRD-SYN-002` — Candidate predicates | MUST | NFR-AI-002; NFR-PRV-003; NFR-EVI-005 |
| `PRD-SYN-003` — Candidate rationale | MUST | NFR-AI-002; NFR-PRV-003; NFR-EVI-005 |
| `PRD-SYN-004` — Distractors and rejected alternatives | MUST | NFR-AI-002; NFR-PRV-003; NFR-EVI-005 |
| `PRD-SYN-005` — User edits | SHOULD | NFR-AI-002; NFR-PRV-003; NFR-EVI-005 |
| `PRD-PAT-001` — Patch specification | MUST | NFR-SEC-002; NFR-SEC-003; NFR-REL-007; NFR-MNT-003 |
| `PRD-PAT-002` — Concrete diff | MUST | NFR-SEC-002; NFR-SEC-003; NFR-REL-007; NFR-MNT-003 |
| `PRD-PAT-003` — Human approval before application | MUST | NFR-SEC-002; NFR-SEC-003; NFR-REL-007; NFR-MNT-003 |
| `PRD-PAT-004` — Safe application and rollback | MUST | NFR-SEC-002; NFR-REL-007 |
| `PRD-PAT-005` — Codex integration boundary | MUST | NFR-SEC-002; NFR-SEC-003; NFR-REL-007; NFR-MNT-003 |
| `PRD-PAT-006` — Programmatic Codex invocation | COULD | NFR-SEC-002; NFR-SEC-003; NFR-REL-007; NFR-MNT-003 |
| `PRD-SEL-001` — Deterministic subset selection | MUST | NFR-DET-004; NFR-PERF-003 |
| `PRD-SEL-002` — Local minimality statement | MUST | NFR-DET-004; NFR-PERF-003; NFR-EVI-001 |
| `PRD-SEL-003` — Transparent cost dimensions | MUST | NFR-DET-004; NFR-PERF-003; NFR-EVI-001 |
| `PRD-SEL-004` — Held-out isolation | MUST | NFR-DET-004; NFR-PERF-003; NFR-EVI-001 |
| `PRD-VAL-001` — Deterministic verification | MUST | NFR-DET-007; NFR-REL-002; NFR-CIO-002 |
| `PRD-VAL-002` — Synthesis-set acceptance | MUST | NFR-DET-007; NFR-PERF-001; NFR-PRV-006; NFR-REL-002 |
| `PRD-VAL-003` — Held-out evaluation | MUST | NFR-DET-007; NFR-PERF-001; NFR-PRV-006; NFR-REL-002 |
| `PRD-VAL-004` — Ablation | MUST | NFR-DET-007; NFR-PERF-001; NFR-PRV-006; NFR-REL-002 |
| `PRD-VAL-005` — Overhead measurement | MUST | NFR-PERF-001; NFR-PERF-002; NFR-PERF-006 |
| `PRD-VAL-006` — Privacy properties | MUST | NFR-PRV-001; NFR-PRV-006; NFR-PRV-007 |
| `PRD-VAL-007` — Behavioral regression | MUST | NFR-DET-002; NFR-REL-007; NFR-PERF-002 |
| `PRD-RES-001` — Status taxonomy | MUST | NFR-EVI-001; NFR-EVI-005; NFR-UX-003; NFR-MNT-005 |
| `PRD-RES-002` — Trust assumptions | MUST | NFR-EVI-001; NFR-EVI-005; NFR-UX-003; NFR-MNT-005 |
| `PRD-RES-003` — Proof surface package | MUST | NFR-EVI-001; NFR-EVI-005; NFR-UX-003; NFR-MNT-005 |
| `PRD-RES-004` — Claim-safe copy | MUST | NFR-EVI-001; NFR-EVI-005; NFR-UX-003; NFR-MNT-005 |
| `PRD-CI-001` — Machine-checkable command | MUST | NFR-CIO-001; NFR-CIO-002; NFR-CIO-003 |
| `PRD-CI-002` — Regression test | MUST | NFR-CIO-001; NFR-CIO-002; NFR-CIO-003 |
| `PRD-CI-003` — GitHub Actions workflow | SHOULD | NFR-CIO-004 |
| `PRD-CI-004` — GitHub Action product packaging | COULD | NFR-CIO-010 (packaging remains COULD in PRD) |
| `PRD-JDG-001` — One-command judge mode | MUST | NFR-ENV-001; NFR-INS-003; NFR-UX-001; NFR-CIO-005 |
| `PRD-JDG-002` — Deterministic verification command | MUST | NFR-ENV-001; NFR-INS-003; NFR-UX-001; NFR-CIO-005 |
| `PRD-JDG-003` — Supported-platform statement | MUST | NFR-ENV-001 through NFR-ENV-006 |
| `PRD-JDG-004` — Replay provenance | MUST | NFR-DET-008; NFR-AI-006; NFR-EVI-002; NFR-EVI-003 |
| `PRD-JDG-005` — Under-three-minute comprehension | MUST | NFR-UX-001 through NFR-UX-008 |
| `PRD-HAC-001` — Codex collaboration evidence | MUST | NFR-CIO-006; NFR-CIO-007; NFR-CIO-008; NFR-AI-001 |
| `PRD-HAC-002` — GPT-5.6 evidence | MUST | NFR-CIO-006; NFR-CIO-007; NFR-CIO-008; NFR-AI-001 |
| `PRD-HAC-003` — Primary Codex Session ID | MUST | NFR-CIO-008 |
| `PRD-HAC-004` — Repository access | MUST | NFR-INS-001; NFR-CIO-005; NFR-CIO-006 |
| `PRD-HAC-005` — Pre-existing concept disclosure | MUST | NFR-CIO-006; NFR-CIO-007; NFR-CIO-008; NFR-AI-001 |
| `PRD-HAC-006` — Demo video | MUST | NFR-UX-001; NFR-CIO-008 |
| `PRD-HAC-007` — Third-party rights | MUST | NFR-SEC-008; NFR-CIO-006 |
| `PRD-HAC-008` — Judge availability through the judging period | MUST | NFR-CIO-007; NFR-CIO-010 |
| `PRD-HAC-009` — Submission language | MUST | NFR-UX-006 |
| `PRD-SEC-001` — No raw prompts or artifacts in telemetry | MUST | NFR-PRV-001; NFR-PRV-003; NFR-PRV-007 |
| `PRD-SEC-002` — Repository and log content treated as untrusted | MUST | NFR-SEC-004; NFR-AI-005; NFR-AI-007 |
| `PRD-SEC-003` — Secret scanning | MUST | NFR-SEC-005; NFR-PRV-007 |
| `PRD-SEC-004` — Workspace-only patching | MUST | NFR-SEC-001; NFR-SEC-002; NFR-SEC-006 |
| `PRD-SEC-005` — Scoped digest strategy | SHOULD | NFR-DET-002; NFR-SEC-007; NFR-PRV-005 |
| `PRD-SEC-006` — No external product analytics | MUST | NFR-SEC-010; NFR-PRV-004 |

---

## 21. Non-waivable constraints

The following cannot be waived for the hackathon MVP:

- meaningful GPT-5.6 product use and documented Codex use;
- deterministic software as the final verdict authority;
- no raw prompt or raw action artifact in canonical telemetry/evidence/export;
- no-key, no-production-side-effect replay for judges;
- explicit recorded-versus-live provenance;
- workspace-scoped, human-approved patching;
- honest `UNKNOWN`/`ERROR` handling;
- official repository, video, access, and submission requirements;
- claim-safe language that avoids universal proof, human-intent verification, global minimality, or privacy guarantees.

---

## 22. Decisions delegated to later documents

### `docs/FORMAL_MODEL.md`

- operational-obligation semantics;
- probe dependency closure and predicate coverage;
- total verdict precedence;
- primary-cost dimensions and separate tie-break key;
- exact oracle and optimized-selector equivalence;
- bounded minimality, optimal-class, and ablation semantics.

### `docs/EXPERIMENT.md`

- exact compliant/violating scenario count and seeds;
- synthesis/held-out split;
- candidate-universe instance and measured primary-cost inputs;
- descriptive interval implementation and uncertainty display;
- benchmark workload and run order;
- exact held-out continuation/pivot logic.

### `docs/ARCHITECTURE.md`

- exact package-manager patch version;
- monorepo package layout;
- process topology and local ports;
- schema-validation library;
- canonical JSON library or implementation;
- OpenTelemetry SDK/exporter mapping;
- persistent/ephemeral path layout;
- concrete model client and request construction;
- exact patch allowlist;
- command implementation.

### `docs/THREAT_MODEL.md`

- attacker capabilities and trust boundaries;
- prompt-injection taxonomy;
- key compromise and digest attack analysis;
- trace fabrication and evidence-integrity limits;
- surveillance abuse cases;
- residual risk acceptance.

These documents may select mechanisms but must satisfy the properties and thresholds defined here.

---

## 23. External normative and operational references

Verified on 2026-07-19:

- OpenAI Build Week Official Rules: <https://openai.devpost.com/rules>
- OpenAI Build Week FAQ: <https://openai.devpost.com/details/faqs>
- OpenAI GPT-5.6 model documentation: <https://developers.openai.com/api/docs/models/gpt-5.6-sol>
- Node.js release status: <https://nodejs.org/en/about/previous-releases>
- Microsoft WSL filesystem guidance: <https://learn.microsoft.com/en-us/windows/wsl/filesystems>
- JSON Canonicalization Scheme, RFC 8785: <https://www.rfc-editor.org/rfc/rfc8785.html>
- HMAC, RFC 2104: <https://www.rfc-editor.org/rfc/rfc2104.html>
- OpenTelemetry Semantic Conventions: <https://opentelemetry.io/docs/specs/otel/semantic-conventions/>
- WCAG 2.2: <https://www.w3.org/TR/WCAG22/>

Official hackathon rules and current OpenAI documentation override this summary if they change.

---

## 24. Approval statement

This NFR is ready to be stored as:

```text
/home/gila/code/tekmerion/docs/NFR.md
```

Approval means:

- the supported environment and quality budgets are frozen;
- implementation must create evidence for every MUST requirement or an allowed human-approved waiver;
- `EXPERIMENT.md`, `ARCHITECTURE.md`, `THREAT_MODEL.md`, `PLAN.md`, and `AGENTS.md` must preserve these constraints;
- performance, reproducibility, privacy, and security claims remain unearned until their release gates pass on the implemented system.
