# TEKMERION Judge Guide

## P0 status

This is a pre-implementation guide. At P0 there is no application server, judge UI, npm workspace, installed dependency set, scenario runner, model integration, experiment, or claim verifier. The future judge flow described by the specifications is not runnable yet.

The only P0 executable is the dependency-free repository secret scanner. K0 remains subject to explicit human review.

## Reference environment

Use Ubuntu 24.04 LTS under WSL2 and keep the repository in the Linux filesystem.

Activate nvm explicitly before every project command:

```bash
cd /home/gila/code/tekmerion
source "$HOME/.nvm/nvm.sh"
nvm use --silent 24.15.0
node --version
npm --version
```

Expected login-shell versions are Node.js `v24.15.0` and npm `11.12.1`.

A non-login WSL invocation may resolve to system Node.js `v18.19.1` and npm `9.2.0`. Do not replace system Node or modify global shell configuration; activate nvm as shown.

## P0 review path

Inspect the repository and run the scanner with the pinned runtime:

```bash
cd /home/gila/code/tekmerion
source "$HOME/.nvm/nvm.sh"
nvm use --silent 24.15.0
git status --short
git diff --check
git diff --name-only
node scripts/scan-secrets.mjs --working-tree --history
```

The scanner is non-interactive. A zero exit means its fixed patterns found no secret in the selected scopes. A nonzero exit blocks K0. Its output contains paths, categories, and counts only; it never prints the matched value or source context.

## Planned judge path — not implemented at P0

The specifications reserve the following future interface. These commands are documentation only until P1 and later phases create the package metadata and implementation:

```bash
cd /home/gila/code/tekmerion
source "$HOME/.nvm/nvm.sh"
nvm use --silent 24.15.0
# Future only; unavailable at P0:
npm ci
npm run judge
npm run verify:claim
```

The final judge replay is intended to require no OpenAI API key and no outbound network after dependencies are installed. P0 does not claim that behavior has been built or validated.

## Claim and evidence boundaries

The future product is bounded to a local simulated deployment workflow. It must not contact production infrastructure or let GPT-5.6 determine a final verdict. Canonical telemetry and evidence must retain no raw prompt or raw action manifest.

The strongest allowed future result is `TESTABLE UNDER STATED ASSUMPTIONS`. No current result exists.
