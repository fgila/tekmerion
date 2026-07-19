# TEKMERION — The Proof Surface Compiler

TEKMERION is an OpenAI Build Week Developer Tools project. It accepts a bounded operational guarantee and a controlled runnable workflow, determines whether current telemetry can evaluate that guarantee, and is designed to materialize the scenario-minimal semantic evidence needed to make the guarantee testable under stated assumptions.

The MVP wedge is approval-bound execution for a simulated agentic deployment workflow:

```text
Planner → Approval UI → Executor → Simulated deploy tool
```

Hero guarantee:

> Every irreversible execution must match the action and claim-relevant state approved by the user, using a fresh and non-replayable approval.

Documented fallback guarantee, available only through its kill gate:

> The executed action manifest must match the approved action manifest.

## Current status

P0 is committed and K0 was human-approved. The P1A checkpoint provides the deterministic baseline vertical slice:

- npm workspaces and exact runtime/dependency pins;
- a strict `ActionManifest` and four-field `CanonicalActionProjection` contract;
- one in-memory compliant deployment and one matched FF01 manifest-drift deployment;
- a virtual clock and seeded OpenTelemetry identifiers;
- five local baseline span records per run, normalized without identifiers or timestamps;
- an isolated control-plane comparison proving the two executions differ semantically;
- a deterministic baseline result of A04 `UNKNOWN`, hero `UNKNOWN`, and `UNTESTABLE WITH CURRENT EVIDENCE`;
- 78 passing tests, including normalizer non-degeneracy, counterfactual ground-truth isolation, privacy, and 20-cycle replay coverage;
- exact prospective-commit clean-room installation, validation, verification, build, dependency listing, and secret scanning;
- a minimal Next.js health shell, not the product UI.

P1A logic and tests have human technical approval. K1 has not been attempted. P1B proof-surface instrumentation, Q04/Q06 evidence, R05, GPT-5.6 integration, selection, held-out experiments, patching, and the full judge UI have not started.

## Governing documents

Read these project documents in precedence order:

1. `docs/PRODUCT_BRIEF.md`
2. `docs/PRD.md`
3. `docs/NFR.md`
4. `docs/FORMAL_MODEL.md`
5. `docs/EXPERIMENT.md`
6. `docs/THREAT_MODEL.md`
7. `docs/ARCHITECTURE.md`
8. `PLAN.md`
9. `AGENTS.md`

Current specification tags:

- `spec-v1.1` identifies the original frozen pre-implementation specification.
- `spec-v1.1.1` identifies the human-approved hierarchy and canonical-action-projection correction.

## Supported environment

The reference environment is Ubuntu 24.04 LTS under WSL2 with Node.js `24.15.0` and npm `11.12.1`. Keep the repository in the Linux filesystem at `/home/gila/code/tekmerion`.

Activate nvm explicitly before every project command:

```bash
cd /home/gila/code/tekmerion
source "$HOME/.nvm/nvm.sh"
nvm use --silent 24.15.0
node --version
npm --version
```

A plain non-login WSL invocation may resolve to the system Node.js `18.19.1` and npm `9.2.0`. That system installation is not the project runtime. Do not replace it or modify global shell configuration for TEKMERION.

## Install and replay P1A

No OpenAI API key, cloud account, database, Docker service, or Collector is needed.

```bash
npm ci
npm run reset
npm run verify
```

The expected baseline output is:

```text
P1A baseline pair reproduced.
A04: UNKNOWN
Hero: UNKNOWN
UNTESTABLE WITH CURRENT EVIDENCE
```

`npm run verify:claim` intentionally exits `20`, the public code for `UNKNOWN`. It does not turn missing evidence into success or failure. `npm run validate` treats that exact status as the expected P1A result while requiring every other P1A check to exit zero.

Useful checkpoint commands:

```bash
npm run runtime:check
npm run test:semantic-baseline
npm run test:privacy
npm run verify:ground-truth-isolation
npm run test:repro
npm run scan:secrets
npm run build
npm run validate
```

## Health shell

The architecture-required web package currently exposes only a health shell. It is not the judge experience or full product UI.

```bash
npm run judge
```

The command performs a production build first, then the server binds to 127.0.0.1:3000; Next.js telemetry is disabled. Open `http://127.0.0.1:3000/` or request `http://127.0.0.1:3000/api/health`, then stop the server with Ctrl+C.

## P1A evidence boundary

The two pair members use the same request, seed, virtual schedule, stages, generic success status, event count, trace identifiers, and baseline telemetry. FF01 changes only the effective deployment version after approval. The separate control plane reconstructs the approved and invoked four-field action projections and observes that one run matches while the other does not.

Baseline telemetry contains exactly these semantic attributes:

```text
tekmerion.workflow.stage
tekmerion.approval.received
tekmerion.executor.called
tekmerion.executor.status
```

It contains no raw prompt, raw action manifest, scenario label, family, seed, injector, partition, ground truth, expected verdict, Q04 digest, or Q06 digest. The normalizer removes trace/span identifiers and virtual timestamps. Generated local files live under `.tekmerion/`, are ignored by Git, and remain in secret-scan scope.

The control-plane divergence is not verifier evidence. The proof package consumes only strict normalized traces and therefore reports missing A04 action-equivalence evidence as `UNKNOWN`. GPT-5.6 and Codex output do not determine that result.

## Dependencies and provenance

All direct dependency versions are exact. Purposes, licenses, alternatives, install effects, excluded packages, and the current production-audit exception are recorded in `docs/DEPENDENCIES.md`.
The moderate transitive PostCSS advisory is accepted temporarily for P1A, with no high or critical production advisory present. The `@emnapi/runtime@1.11.2` optional-tree extraneous report reproduces after clean `npm ci` and remains documented rather than hidden by an unsafe override.

Human contributors own product direction, specifications, obligation coverage, acceptance decisions, and review gates. Codex materializes requested changes but does not approve its own work. GPT-5.6 integration is future work; no live or recorded model artifact exists in P1A.

Product research and concept development predated implementation. Implementation began only after the governing specification was frozen and corrected.

## Limits

P1A proves only that the allowed baseline evidence cannot distinguish its one controlled compliant/FF01 pair, under the declared deterministic fixture. It is not a held-out experiment, a selected proof surface, or evidence that the hero guarantee is testable. It contacts no production system and performs no irreversible external action.
P1A state-file safety assumes one writer. It rejects pre-existing traversal, symlinks, and unsupported entries, but it is not a defense against a concurrent same-user process mutating the workspace.

TEKMERION does not claim universal correctness, human-intent verification, authorization legitimacy, global minimality, complete future violation detection, guaranteed privacy, non-repudiation, or production readiness. The strongest allowed future success statement remains:

```text
TESTABLE UNDER STATED ASSUMPTIONS
```
