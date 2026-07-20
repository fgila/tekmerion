# TEKMERION Judge Guide

## P2 K2 candidate status

P0/K0 and P1/K1 are human-approved, committed, and pushed. The current uncommitted P2 candidate adds the exact 12-pair FF01-FF04 synthesis catalog, independently computed A01-A07 control truth, matched generic baseline evidence, and deterministic baseline-sufficiency analysis while preserving P1.

Automated K2 validation passes, but explicit human K2 review is pending. GPT-5.6, executable held-out scenarios, full-catalog proof-surface selection, patch generation, `EvidencePackage`, ablation, performance work, and the full product UI are absent. The web package remains a health shell only.

## Reference environment

Use Ubuntu 24.04 LTS under WSL2 and keep the repository in the Linux filesystem.

Activate nvm explicitly before every command:

```bash
cd /home/gila/code/tekmerion
source "$HOME/.nvm/nvm.sh"
nvm use --silent 24.15.0
node --version
npm --version
```

Expected versions are Node.js `v24.15.0` and npm `11.12.1`. A non-login WSL invocation may resolve to system Node.js 18/npm 9; do not use that runtime for this project.

## Install and validate

```bash
npm ci
npm run validate
```

`npm run validate` is non-interactive. It checks the exact runtime, formatting, lint, strict types, 243 unique unit/integration/privacy/isolation/replay tests, focused P1/P2 contracts, fixture drift, public exit codes, the Next.js production build, secret scan, and the expected default hero status. It exits zero only when `npm run verify:claim` returns the required `UNKNOWN` code `20`.

No OpenAI API key or outbound service is required. Next.js telemetry is disabled.

## Replay the P1 vertical slice

```bash
npm run reset
npm run p1:vertical-slice -- --check
npm run verify
```

Verified output:

```text
P1 fixtures: verified
Baseline A04: UNKNOWN
Selected compliant R05/A04: TRUE/PASS
Selected FF01 R05/A04: FALSE/FAIL
Hero compliant/FF01: UNKNOWN/UNKNOWN
Toy oracle: 8 subsets, 2 equal-cost optima.
```

The baseline executions remain matched and normalize identically. The selected profile adds Q04 at approval and independently reconstructed Q06 at the actual tool boundary. A separate producer writes a strict versioned artifact containing only neutral normalized-trace tuples; the public verifier safely loads it and independently recomputes R05 and claim outcomes without workflow, fault-family, scenario, or control-plane access.

The toy universe has three probes/predicates, eight subsets, six sufficient surfaces, and two equal-primary-cost optima. `TieBreakKey` selects `TR01` / `TQ01`; this is not the canonical or global proof surface.

The default `npm run verify:claim` checks the hero in neutral slot `selected-1` and exits `20` (`UNKNOWN`). The verifier does not receive compliant/FF01 labels. Explicit A04 cases exit `20` for baseline, `0` for `selected-1`, and `10` for `selected-2`. Invalid input is `30`; runtime/integrity error is `40`.

## Replay the P2 synthesis baseline

```bash
npm run experiment:baseline -- --check
npm run test:scenario-catalog
npm run test:baseline-leakage
npm run verify:held-out-isolation
```

Verified output includes:

```text
P2 baseline fixture: verified
Synthesis pairs: 12; executions: 24; families: 3/3/3/3
Canonical baseline status: UNTESTABLE WITH CURRENT EVIDENCE
Existing-evidence control: ALREADY TESTABLE
```

`experiment:baseline` accepts exactly `--check` or `--write`. Normal validation always uses `--check`; `--write` is only for an explicitly reviewed fixture update. The underlying runner exits `0` on success and `2` for invalid arguments or operational failure.

Each catalog row runs one compliant and one violating member with the same request, seed, virtual schedule, five generic stages, event count, status, topology, timing, and identifier-generation procedure. FF01-FF04 violations are computed from semantic action, state, approval-ledger, identity, and virtual-time objects; scenario labels and expected results are asserted only afterward in the experiment control plane.

Every pair has identical raw generic baseline bytes and identical normalized evidence. All twelve return hero `UNKNOWN` / `UNTESTABLE WITH CURRENT EVIDENCE` because A01-A07 claim-specific evidence is absent. The P2 normalizer remains non-constant and detects real generic count, status, stage name/order, topology, and timing changes.

The tracked report uses neutral pair ordinals only. Detailed sanitized truth is isolated under `.tekmerion/control/`. No held-out payload is present or loaded, and no P2 result uses Q04/Q06 to become decidable.

Generated local artifacts are under:

```text
.tekmerion/telemetry/
.tekmerion/results/
.tekmerion/control/
```

Baseline telemetry/results contain no Q04/Q06 values. Beyond baseline generic telemetry, the selected profile adds only boundary-specific HMAC digests and exact version metadata as claim-specific action evidence. Telemetry, normalized traces, the strict verification input, and proof artifacts retain no raw projections, action manifests, prompts, session keys, secrets, scenario labels, or ground truth. `.tekmerion/control/` remains separate and is never read by normalization, proof assessment, or the public verifier.

## Health shell

```bash
npm run judge
```

The command performs a production build first, then binds only to 127.0.0.1:3000. Open `http://127.0.0.1:3000/` or request `http://127.0.0.1:3000/api/health`. Stop it with Ctrl+C.

The page intentionally reports health only. It must not be presented as the product UI or a completed judge demo.

## Security and dependency checks

```bash
npm run scan:secrets
npm audit --omit=dev
```

The secret scanner emits paths, fixed categories, and counts only. The current production audit reports zero high/critical findings and two disclosed moderate PostCSS findings inherited from the architecture-pinned Next.js version. See `docs/DEPENDENCIES.md`; do not run the audit tool's forced breaking downgrade.

## Interpretation

P1B makes only A04 decidable for the controlled selected-evidence pair; the hero remains `UNKNOWN`. P2 establishes generic baseline insufficiency for the 12 synthesis pairs but does not select a proof surface or make the hero testable. The P1 two-member optimum remains toy-universe validation, not canonical/global minimality, and neither result justifies `TESTABLE UNDER STATED ASSUMPTIONS`. Explicit human K2 approval is still required.
