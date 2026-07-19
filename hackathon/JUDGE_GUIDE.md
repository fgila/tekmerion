# TEKMERION Judge Guide

## P1A status

P0 is committed and K0 was human-approved. The current uncommitted P1A candidate implements only the deterministic baseline slice: one compliant run, one matched FF01 manifest-drift run, local baseline telemetry, normalization, and the expected insufficient-evidence result.

This is not K1 or the final judge experience. Q04/Q06 proof-surface evidence, R05, GPT-5.6, held-out scenarios, selection, patching, and the full product UI are absent. The web package is a health shell only.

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

`npm run validate` is non-interactive. It checks the exact runtime, formatting, lint, strict types, unit/integration/privacy/isolation/replay suites, the Next.js production build, secret scan, and the expected claim status. It exits zero only when `npm run verify:claim` internally returns the required P1A `UNKNOWN` code `20`.

No OpenAI API key or outbound service is required. Next.js telemetry is disabled.

## Replay the baseline pair

```bash
npm run reset
npm run verify
```

Expected output:

```text
P1A baseline pair reproduced.
A04: UNKNOWN
Hero: UNKNOWN
UNTESTABLE WITH CURRENT EVIDENCE
```

The two executions are matched in request, seed, virtual schedule, stages, generic success status, event count, and baseline telemetry. The isolated control plane observes that FF01 changed the effective version after approval. That control-plane result is not available to the proof package.

To inspect the public claim exit contract directly:

```bash
npm run verify:claim
```

The expected exit is `20` (`UNKNOWN`). Treating that status as zero, `PASS`, or `FAIL` would be incorrect.

Generated local artifacts are under:

```text
.tekmerion/telemetry/
.tekmerion/results/
.tekmerion/control/
```

Telemetry/results contain no raw action manifest, prompt, secret, scenario label, ground truth, Q04 digest, or Q06 digest. `.tekmerion/control/` is a separate experiment-control record and is never read by telemetry normalization or proof assessment.

## Health shell

```bash
npm run judge
```

The command performs a production build first, then binds only to 127.0.0.1:3000. Open `http://127.0.0.1:3000/` or request `http://127.0.0.1:3000/api/health`. Stop it with Ctrl+C.

The page intentionally reports only P1A health. It must not be presented as the product UI or a completed judge demo.

## Security and dependency checks

```bash
npm run scan:secrets
npm audit --omit=dev
```

The secret scanner emits paths, fixed categories, and counts only. The current production audit reports zero high/critical findings and two disclosed moderate PostCSS findings inherited from the architecture-pinned Next.js version. See `docs/DEPENDENCIES.md`; do not run the audit tool's forced breaking downgrade.

## Interpretation

P1A demonstrates only that the current baseline evidence is insufficient for A04 on this controlled pair. It does not make the hero guarantee testable and does not justify `TESTABLE UNDER STATED ASSUMPTIONS`. Human review is required before any P1B work begins.
