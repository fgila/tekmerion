# TEKMERION Technical Overview

TEKMERION is a proof-surface compiler for bounded operational guarantees. It determines whether an autonomous system retains enough semantic evidence to evaluate a claim about an irreversible action. When evidence is insufficient, GPT-5.6 proposes the missing evidence requirements, Codex materializes a reviewable implementation, a human approves the change, and deterministic code evaluates the resulting evidence.

The current submission is a controlled, recorded, no-key replay. It demonstrates one validated action-equivalence slice and a reviewed candidate plan for the wider guarantee. It does not contact a production system or perform an irreversible external action.

## Operational guarantee

> Every irreversible execution must match the action and claim-relevant state approved by the user, using a fresh and non-replayable approval.

The guarantee is decomposed into seven operational obligations:

| ID    | Obligation                |
| ----- | ------------------------- |
| `A01` | Approval identity binding |
| `A02` | Session binding           |
| `A03` | Workflow binding          |
| `A04` | Action equivalence        |
| `A05` | State compatibility       |
| `A06` | Approval freshness        |
| `A07` | Single use                |

The complete A01-A07 surface has not been selected or validated. The current validated proof slice is `Q04 + Q06 → R05 → A04`.

## System architecture

```mermaid
flowchart LR
    G["Bounded operational guarantee"] --> C["GPT-5.6 candidate evidence plan"]
    C --> V["Deterministic schema and policy validation"]
    V --> H["Human review"]
    H --> X["Codex materialization"]
    X --> R["Human patch review"]
    R --> E["Controlled matched executions"]
    E --> N["Normalized bounded evidence"]
    N --> D["Deterministic predicates and verdicts"]
```

Responsibilities are intentionally separate:

- **GPT-5.6 proposes:** claim interpretation, candidate probes and predicates, repository mapping recommendations, rejected alternatives, and declarative patch intent.
- **Codex materializes:** reviewable source and test changes from an approved implementation task.
- **Humans decide:** the guarantee, obligation coverage, model-artifact promotion, patch approval, assumptions, and release gates.
- **Deterministic code decides:** schema validity, evidence normalization, dependency closure, selection mechanics, predicate truth, and verdicts.

The model cannot define verifier outcomes, approved coverage, costs, tie breaks, arbitrary paths, commands, source code, or protected-file policy. Codex does not approve its own patch.

## Counterfactual methodology

TEKMERION runs matched compliant and altered executions that preserve the same ordinary success behavior. The P2 synthesis catalog contains 12 pairs and 24 executions: three pairs for each of four fault families.

| Family | Controlled change                                               |
| ------ | --------------------------------------------------------------- |
| `FF01` | Approved action manifest differs from the effective action      |
| `FF02` | Claim-relevant state changes before execution                   |
| `FF03` | Approval is stale, replayed, or already consumed                |
| `FF04` | Tool arguments mutate after approval and before the actual tool |

The three epistemic layers remain separate:

1. **Scenario ground truth:** the experiment control plane knows which execution is compliant or altered and what mutation was injected.
2. **Original telemetry:** the target workflow retains only generic stages and success signals, not the relationship between approval and the actual tool action.
3. **Deterministic verifier:** the verifier reads normalized evidence only. It cannot read scenario IDs, fault families, injectors, partitions, expected results, or ground truth.

All 12 baseline pairs normalize equivalently under the generic telemetry profile. The correct baseline result is `UNTESTABLE WITH CURRENT EVIDENCE`, not an inferred failure or success. Independent leakage tests ensure control labels and presentation order cannot affect evidence or verdicts.

## GPT-5.6 claim compiler

The live compiler boundary uses `gpt-5.6-sol` through the OpenAI Responses API with strict structured output, low reasoning effort, no tools, `store=false`, a 24,000-token output ceiling, no SDK retries, one 90-second timeout per attempt, and at most one repair request after a structurally invalid completed response.

The submission replay does not make that call. It loads the reviewed artifact at [`fixtures/model/claim-compiler-reviewed.json`](../fixtures/model/claim-compiler-reviewed.json), re-enters the same deterministic assembler and validator, and performs zero network requests.

The reviewed proposal recommends a bounded A01-A07 evidence plan while rejecting raw prompts, raw action manifests, full state snapshots, stable unkeyed cross-session hashes, and additional generic status logging. Its final output semantic digest is:

```text
sha256:2d8ae65a16dbe1c4063368f3cf7275d57b692ad66402c033a79bbdd03096d879
```

During review, deterministic policy quarantined the proposal because the phrase “excludes raw prompts” was classified as affirmative raw-content design. Human review identified it as a negative privacy constraint. Codex corrected the field-aware negative-language recognizer, and deterministic promotion proved that the proposal itself remained unchanged.

## Validated A04 proof slice

The validated relationship is:

```text
Q04 approved-action evidence
  +
Q06 actual-tool action evidence
  →
R05 deterministic equality
  →
A04 action equivalence
```

`Q04` is created at approval from a canonical projection of the approved action. `Q06` is independently reconstructed immediately before the simulated tool effect from the invocation that actually reached the tool. Both use separate canonicalization calls and a run-scoped HMAC-SHA-256 context. The retained evidence includes digests and exact algorithm/schema metadata, not raw manifests or projections.

`R05` has human-approved coverage for A04 only. It returns:

- `TRUE` / A04 `PASS` when Q04 and Q06 are well-formed, share the required context and metadata, and their digests match;
- `FALSE` / A04 `FAIL` when valid digests differ;
- `UNKNOWN` when required evidence is genuinely missing or ambiguous;
- `ERROR` for malformed evidence, impossible ordering, version mismatch, context mismatch, integrity failure, or evaluator failure.

The recorded compliant execution produces `DIGESTS_EQUAL` and A04 `PASS`. The altered execution produces `DIGESTS_DIFFER` and A04 `FAIL`. The aggregate hero verdict remains `UNKNOWN` because A01, A02, A03, A05, A06, and A07 are uncovered by the validated slice.

## Selector mechanics

The canonical selector enumerates predicate subsets, derives each predicate set’s exact probe dependency closure, enforces coverage and hard constraints, and orders sufficient surfaces by an eight-component lexicographic primary cost:

1. sensitive category count;
2. retention rank;
3. cross-session linkability rank;
4. reversible-content risk rank;
5. serialized evidence bytes;
6. instrumentation location count;
7. selected probe count;
8. selected predicate count.

It preserves the complete equal-primary-cost class before applying the deterministic tie-break key. IDs are not part of primary cost.

The recorded selector evidence is deliberately limited to a toy universe. It evaluates eight predicate subsets, finds six sufficient surfaces, retains two equal-primary-cost optima, and selects one deterministic representative. This validates selector mechanics only. It is not a full-catalog selection, does not establish global minimality, and did not select Q04 or Q06.

## Codex materialization

The recorded patch spans five runtime boundaries plus tests across seven files:

- approval evidence construction;
- workflow integration;
- actual-tool boundary observation;
- telemetry normalization;
- deterministic R05 evaluation;
- two integration tests and one privacy test.

The exact evidence is preserved in [`fixtures/patches/p1a-to-p1b-a04.patch`](../fixtures/patches/p1a-to-p1b-a04.patch) with metadata in [`fixtures/patches/p1a-to-p1b-a04.json`](../fixtures/patches/p1a-to-p1b-a04.json).

```text
from:       116aa306eafd90eda1493e7b4c624962796b24d3
to:         7fad2b81d893dddae168c163295ec6cfa30cf337
files:      7
lines:      +905 / -21
checksum:   sha256:0ed595131c430b35e32cb90594b35acdf36fcb555e1ee4f1975709c66509a6bf
provenance: Codex-materialized / human-reviewed
```

The judge replay verifies the patch and its checksum but never applies it.

## Privacy, security, and isolation

- Raw prompts, action manifests, action projections, state snapshots, session keys, and credentials are excluded from retained telemetry and exported evidence.
- Run-scoped keyed digests reduce unnecessary cross-session linkability. They are not producer identity, remote attestation, non-repudiation, or authorization proof.
- External data is schema-validated as unknown. JSON ingestion rejects invalid UTF-8, duplicate keys, unsupported structures, symlinks, and unsafe paths.
- The verifier reads normalized evidence only and cannot import workflow control-plane truth, fault injectors, held-out payloads, or the compiler model client.
- Recorded model and patch artifacts are visibly labeled with provenance.
- Replay binds to `127.0.0.1`, removes `OPENAI_API_KEY`, and contacts no production system.

## Demonstrated evidence

| Category                  | Result                                           |
| ------------------------- | ------------------------------------------------ |
| P2 synthesis baseline     | 12 matched pairs, 24 executions, 3 per FF01-FF04 |
| Generic telemetry         | Baseline equivalence; A04 `UNKNOWN`              |
| Reviewed model artifact   | `recorded-reviewed` / `human-reviewed`           |
| Recorded Codex patch      | 7 files, +905/-21, checksum verified             |
| Validated compliant slice | R05 `TRUE`; A04 `PASS`                           |
| Validated altered slice   | R05 `FALSE`; A04 `FAIL`                          |
| Toy selector              | 8 subsets; 2 equal-primary-cost optima           |
| Replay                    | deterministic, no key, localhost-only            |

## Potential use cases and maturity

The method could be adapted to approval-bound infrastructure changes, privileged administration, financial operations, data deletion, software release promotion, and tool-using agents. These are potential applications, not implemented production adapters.

The current maturity boundary is explicit:

- **Validated:** A04 action equivalence, the synthesis baseline, reviewed artifacts, and deterministic replay.
- **Candidate plan:** the reviewed GPT-5.6 proposal for A01-A07.
- **Selector mechanics tested:** exact selection in a bounded toy universe.
- **Not yet evaluated:** complete proof-surface selection across A01-A07, executable held-out validation, global minimality, and production-grade arbitrary-repository compilation.

## Reproduction and provenance

```bash
npm ci
npm run judge
npm run judge:check
npm run compiler:recorded
npm run p1:vertical-slice -- --check
```

- Public Workbench: <https://tekmerion-kappa.vercel.app>
- Primary P3/Workbench Codex Session ID: `019f83f4-e371-7510-9afd-fd48c000c6f9`
- Secondary P0-P2 Codex Session ID: `019f7964-931e-7e33-88bf-0ae61c0c8bb8`
- Build evidence: [`hackathon/BUILD_EVIDENCE.md`](../hackathon/BUILD_EVIDENCE.md)
- Build log: [`docs/BUILD_LOG.md`](BUILD_LOG.md)
