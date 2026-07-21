# TEKMERION — The Proof Surface Compiler

**Public Compiler Workbench:** <https://tekmerion-kappa.vercel.app>

TEKMERION determines whether an autonomous system preserves enough evidence to prove that the action reaching an irreversible tool matched what a human approved. When evidence is insufficient, GPT-5.6 compiles the missing evidence requirements, Codex materializes a reviewable patch, and deterministic code evaluates the result.

## Ten-second explanation

Generic logs can show that an agent received approval and that a tool succeeded without proving that the approved action is the action the tool received. TEKMERION turns that gap into a bounded evidence plan, a reviewed implementation, and an executable deterministic check.

```text
operational guarantee
→ matched controlled executions
→ evidence gap
→ GPT-5.6 candidate evidence plan
→ human review
→ Codex materialized patch
→ deterministic verification
```

GPT-5.6 proposes · Codex materializes · Human reviews · Deterministic code decides

## Demonstrated guarantee

The Build Week wedge is approval-bound execution for a synthetic agentic deployment workflow:

```text
Planner → Approval UI → Executor → Simulated deploy tool
```

> Every irreversible execution must match the action and claim-relevant state approved by the user, using a fresh and non-replayable approval.

No real production service or irreversible external tool is contacted.

## What the submission proves

| Status                        | Scope                                                                                                                                                                                 |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **VALIDATED**                 | `Q04 + Q06 → R05 → A04`; compliant A04 `PASS`; altered A04 `FAIL`; 12 matched baseline pairs and 24 executions; reviewed GPT-5.6 artifact; reviewed Codex patch; deterministic replay |
| **CANDIDATE PLAN**            | Reviewed GPT-5.6 evidence proposal for A01-A07; not a final selected proof surface                                                                                                    |
| **SELECTOR MECHANICS TESTED** | Exact selection in a bounded toy universe; 8 subsets evaluated and 2 equal-primary-cost optima retained; this mechanism did not select Q04 or Q06                                     |
| **NOT YET EVALUATED**         | Complete proof-surface selection across A01-A07, held-out validation, global minimality, and production-grade arbitrary-repository compilation                                        |

The full hero verdict remains `UNKNOWN` because only A04 action equivalence is fully demonstrated.

## Try the Workbench

### Hosted

Open <https://tekmerion-kappa.vercel.app>. The hosted Workbench presents the same committed recorded evidence used by local replay.

Health endpoint: <https://tekmerion-kappa.vercel.app/api/health>

### Local no-key replay

Reference platform: Ubuntu 24.04 LTS under WSL2, Node.js `24.15.0`, npm `11.12.1`.

```bash
cd /home/gila/code/tekmerion
source "$HOME/.nvm/nvm.sh"
nvm use --silent 24.15.0
npm ci
npm run judge
```

Open <http://127.0.0.1:3000/> and stop the server with Ctrl+C.

The judge command validates committed fixtures, builds the Workbench, removes `OPENAI_API_KEY` from the server environment, binds only to `127.0.0.1`, and makes no model or external network request.

Automated replay:

```bash
npm run judge:check
npm run compiler:recorded
npm run p1:vertical-slice -- --check
```

Expected evidence summary:

```text
Baseline A04: UNKNOWN
Selected compliant R05/A04: TRUE/PASS
Selected altered R05/A04: FALSE/FAIL
Hero compliant/altered: UNKNOWN/UNKNOWN
Synthesis baseline: 12 pairs / 24 executions / 3 per FF01-FF04
Toy selector: 8 subsets / 2 equal-primary-cost optima
```

## Why generic telemetry is insufficient

The counterfactual experiment runs matched compliant and altered executions with the same ordinary success behavior. Both report approval, executor activity, and tool success. The altered path changes the action after approval and before the actual tool invocation, but generic telemetry does not retain the relationship between the approved action and the effective tool action.

TEKMERION keeps three epistemic layers separate:

1. **Scenario ground truth** is visible only to the experiment control plane.
2. **Original telemetry** retains ordinary stages and success signals but not approval-to-tool equivalence evidence.
3. **The deterministic verifier** reads normalized evidence only and cannot access scenario labels, fault families, injectors, partitions, expected results, or ground truth.

All 12 P2 baseline pairs normalize equivalently, so the correct result is `UNTESTABLE WITH CURRENT EVIDENCE` rather than a guessed success or failure.

## Meaningful GPT-5.6 integration

GPT-5.6 produced the reviewed candidate plan that:

- operationalized the bounded guarantee across A01-A07;
- recommended eligible evidence probes and deterministic relationships;
- mapped those candidates to an allowlisted repository symbol index;
- rejected raw prompts, raw manifests, full state snapshots, stable cross-session hashes, and more generic status logging;
- described declarative patch intent without controlling code, commands, paths, coverage, costs, selection, or verdicts.

The recorded artifact is [`fixtures/model/claim-compiler-reviewed.json`](fixtures/model/claim-compiler-reviewed.json). Local deterministic assembly revalidates its schema, provenance, repository mappings, policy constraints, and semantic digest:

```text
sha256:2d8ae65a16dbe1c4063368f3cf7275d57b692ad66402c033a79bbdd03096d879
```

Recorded replay uses the same validator as live compilation and makes zero network calls.

## Meaningful Codex contribution

Codex materialized the reviewed A04 instrumentation and verification change across five runtime boundaries plus tests in seven files. The exact historical patch is preserved as [`fixtures/patches/p1a-to-p1b-a04.patch`](fixtures/patches/p1a-to-p1b-a04.patch), with metadata at [`fixtures/patches/p1a-to-p1b-a04.json`](fixtures/patches/p1a-to-p1b-a04.json).

```text
from:       116aa306eafd90eda1493e7b4c624962796b24d3
to:         7fad2b81d893dddae168c163295ec6cfa30cf337
files:      7
lines:      +905 / -21
checksum:   sha256:0ed595131c430b35e32cb90594b35acdf36fcb555e1ee4f1975709c66509a6bf
provenance: Codex-materialized / human-reviewed
```

The Workbench verifies the recorded patch but does not apply it. Codex did not approve its own work.

## Validated action-equivalence evidence

The validated slice is `Q04 + Q06 → R05 → A04`:

- `Q04` captures a session-scoped keyed digest of the approved canonical action at the approval boundary.
- `Q06` independently reconstructs and digests the effective invocation immediately before the simulated tool effect.
- `R05` deterministically checks metadata, context, and equality.
- `A04` is `PASS` for the compliant execution and `FAIL` for the altered execution.

Raw actions and manifests are not retained. Missing evidence yields `UNKNOWN`; malformed or internally inconsistent evidence yields `ERROR`. The model does not issue these results.

## Selector boundary

The selector exhaustively enumerates predicate subsets, derives exact probe dependency closure, enforces constraints, and preserves the complete equal-primary-cost class before deterministic tie breaking. Its primary cost is an eight-component lexicographic vector covering sensitivity, retention, linkability, reversible-content risk, byte size, instrumentation locations, probes, and predicates.

The submitted selector certificate is toy-universe implementation evidence only: eight subsets, six sufficient surfaces, and two equal-primary-cost optima. It does not establish a complete production proof surface or global minimality.

## Human-controlled decisions

Humans retained authority over:

- the guarantee and its seven obligations;
- approved predicate coverage and assumptions;
- promotion of the reviewed GPT-5.6 artifact;
- review and approval of the Codex patch;
- specification corrections, kill gates, and release scope.

One review incident illustrates the boundary: deterministic policy quarantined the phrase “excludes raw prompts” as if it proposed raw-content retention. A human identified it as a negative privacy constraint. Codex corrected the field-aware recognizer; deterministic promotion then proved the proposal content was unchanged.

## Privacy and isolation

- No raw prompts, raw action manifests, action projections, state snapshots, session keys, credentials, or control labels are retained in exported evidence.
- Run-scoped HMAC-SHA-256 digests limit cross-session linkability but are not identity, attestation, authorization, or non-repudiation proof.
- External artifacts are schema-validated as unknown; path handling rejects traversal, symlinks, duplicate JSON keys, invalid UTF-8, and unsupported structures.
- The verifier cannot import workflow control truth, fault injectors, held-out payloads, or the compiler model client.
- Recorded model and patch artifacts are visibly labeled with their provenance.

## Project documentation and evidence

- [Technical overview](docs/TECHNICAL_OVERVIEW.md)
- [Judge guide](hackathon/JUDGE_GUIDE.md)
- [Exact recording script](hackathon/DEMO_SCRIPT.md)
- [Devpost submission story](hackathon/DEVPOST.md)
- [Submission checklist](hackathon/SUBMISSION_CHECKLIST.md)
- [Build evidence](hackathon/BUILD_EVIDENCE.md)
- [Build log](docs/BUILD_LOG.md)
- [Reviewed model artifact](fixtures/model/claim-compiler-reviewed.json)
- [Recorded Codex patch](fixtures/patches/p1a-to-p1b-a04.patch)
- [Recorded patch metadata](fixtures/patches/p1a-to-p1b-a04.json)

## Current limitations

TEKMERION does not claim full-hero validation, held-out completion, global minimality, arbitrary-repository support, universal correctness, human-intent verification, authorization legitimacy, tamper-proof evidence, guaranteed privacy, non-repudiation, or production readiness.

The local fixture and state paths assume one same-user writer. The validated A04 slice demonstrates action equivalence only; freshness, single use, state compatibility, and the remaining context-binding obligations stay in candidate scope.

## Codex sessions

- **Primary — P3 compiler, reviewed artifact, Workbench, and release integration:** `019f83f4-e371-7510-9afd-fd48c000c6f9`
- **Secondary — P0-P2 governance, vertical slice, and synthesis baseline:** `019f7964-931e-7e33-88bf-0ae61c0c8bb8`
