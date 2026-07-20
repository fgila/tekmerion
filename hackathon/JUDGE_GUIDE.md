# TEKMERION Judge Guide

## P1B K1 candidate status

P0/K0 and P1A are committed. The current uncommitted P1B candidate preserves the matched insufficient baseline and adds selected Q04/Q06 evidence, deterministic R05 evaluation, verdict semantics, and a bounded exhaustive toy selector.

Automated K1 validation passes, but explicit human K1 review is pending. GPT-5.6, held-out scenarios, FF02-FF04, canonical experiment selection, P2 patching, and the full product UI are absent. The web package remains a health shell only.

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

`npm run validate` is non-interactive. It checks the exact runtime, formatting, lint, strict types, 189 unique unit/integration/privacy/isolation/replay tests, focused formal contracts, fixture drift, public exit codes, the Next.js production build, secret scan, and the expected default hero status. It exits zero only when `npm run verify:claim` returns the required `UNKNOWN` code `20`.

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

P1B makes only A04 decidable for the controlled selected-evidence pair; the hero remains `UNKNOWN`. The two-member optimum is toy-universe validation, not a canonical experiment or global-minimality result, and it does not justify `TESTABLE UNDER STATED ASSUMPTIONS`. Explicit human K1 approval is still required.
