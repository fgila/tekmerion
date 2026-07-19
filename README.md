# TEKMERION — The Proof Surface Compiler

TEKMERION is an OpenAI Build Week Developer Tools project. It is designed to accept a bounded operational guarantee and a controlled runnable workflow, determine whether current telemetry can evaluate that guarantee, and materialize the scenario-minimal semantic evidence needed to make the guarantee testable under stated assumptions.

The MVP wedge is approval-bound execution for a simulated agentic deployment workflow:

```text
Planner → Approval UI → Executor → Simulated deploy tool
```

Hero guarantee:

> Every irreversible execution must match the action and claim-relevant state approved by the user, using a fresh and non-replayable approval.

Documented fallback guarantee, available only through its kill gate:

> The executed action manifest must match the approved action manifest.

## Current status

This repository is at checkpoint P0: repository and governance bootstrap. The specifications and runtime pin are committed, and the P0 governance skeleton is awaiting K0 human review.

The application, npm workspace, dependencies, tests, experiments, model integration, deterministic claim verifier, judge mode, UI, fixtures, and evidence packages have not been implemented. No test, experiment, model, patch, performance, screenshot, or judge result is claimed by this README.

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

## Supported development environment

The reference environment is Ubuntu 24.04 LTS under WSL2 with Node.js `24.15.0` and npm `11.12.1`. The repository must remain in the Linux filesystem at `/home/gila/code/tekmerion`.

Activate nvm explicitly before running any project command:

```bash
cd /home/gila/code/tekmerion
source "$HOME/.nvm/nvm.sh"
nvm use --silent 24.15.0
node --version
npm --version
```

A plain non-login WSL invocation may resolve to the system Node.js `18.19.1` and npm `9.2.0`. That system installation is not the project runtime. Do not replace it or modify global shell configuration for TEKMERION.

## P0 validation utility

The only executable project utility present at P0 is the dependency-free secret scanner. Its existence does not imply that later application or release validation has been implemented.

```bash
cd /home/gila/code/tekmerion
source "$HOME/.nvm/nvm.sh"
nvm use --silent 24.15.0
node scripts/scan-secrets.mjs --working-tree --history
```

The scanner reports only paths, fixed finding categories, and counts. It does not print matched values or surrounding source text.

## Planned public command contract

The specifications reserve commands including `npm ci`, `npm run judge`, `npm run verify:claim`, and `npm run validate`. They are future interfaces and are unavailable at P0 because no `package.json`, dependencies, application, or tests exist yet.

When those commands are implemented, the environment setup remains explicit:

```bash
cd /home/gila/code/tekmerion
source "$HOME/.nvm/nvm.sh"
nvm use --silent 24.15.0
# Future only; these commands do not work at P0:
npm ci
npm run judge
npm run verify:claim
```

## Provenance and roles

- Human contributors own the product direction, specifications, obligation coverage, acceptance decisions, and review gates.
- Codex is used to materialize reviewed repository changes. It does not approve its own changes.
- GPT-5.6 is planned to produce schema-validated claim and evidence candidates at runtime. No GPT-5.6 runtime artifact exists at P0, and model output will never decide `PASS`, `FAIL`, `UNKNOWN`, or `ERROR`.
- Deterministic software is planned to run scenarios, normalize evidence, select proof surfaces, evaluate predicates, and emit status. That runtime does not exist at P0.

Product research and concept development predated implementation. Implementation had not started before this P0 checkpoint. This task is being performed in the primary Codex implementation thread.

## Privacy and safety boundaries

Canonical telemetry and evidence must never retain raw prompts or raw action manifests. The MVP contacts no production system and performs no irreversible external action. Digests are not anonymous data, authorization proof, non-repudiation, or tamper-proof evidence.

The strongest allowed future success statement is:

```text
TESTABLE UNDER STATED ASSUMPTIONS
```

TEKMERION does not claim universal correctness, human-intent verification, global minimality, complete future violation detection, guaranteed privacy, or production readiness.
