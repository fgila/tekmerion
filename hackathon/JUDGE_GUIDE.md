# TEKMERION Judge Guide

## Submission boundary

This is the minimum local no-key replay through P3B. It shows the bounded hero claim, P2 evidence blindness, the reviewed GPT-5.6 artifact, a recorded reviewed Codex patch for A04, and deterministic A04 outcomes. The full hero remains `UNKNOWN`. It does not claim a selected A01-A07 surface, held-out validation, full-hero minimality, an EvidencePackage, or universal correctness.

## Run

```bash
cd /home/gila/code/tekmerion
source "$HOME/.nvm/nvm.sh"
nvm use --silent 24.15.0
npm ci
npm run judge
```

Open [http://127.0.0.1:3000/](http://127.0.0.1:3000/). The server binds only to `127.0.0.1`, removes `OPENAI_API_KEY`, and reads committed fixtures. Stop it with Ctrl+C.

For a non-interactive replay run:

```bash
env -u OPENAI_API_KEY npm run judge:check
```

This validates fixtures, proves recorded compilation makes zero fetch calls, builds the app, starts it locally, and checks the page and health endpoint.

## Evidence shown

1. Seven-obligation guarantee and assumptions.
2. Matched generic traces yielding `UNKNOWN`.
3. `recorded-reviewed` / `human-reviewed` GPT-5.6 proposal.
4. Historical Codex patch from P1A `116aa306eafd90eda1493e7b4c624962796b24d3` to P1B `7fad2b81d893dddae168c163295ec6cfa30cf337`.
5. A04 baseline `UNKNOWN`, compliant `PASS`, FF01 `FAIL`, and hero `UNKNOWN`.
6. Twelve synthesis pairs, 24 executions, three per FF01-FF04 family.
7. Explicit assumptions and limits.

Patch checksum: `sha256:0ed595131c430b35e32cb90594b35acdf36fcb555e1ee4f1975709c66509a6bf`. The replay verifies but never applies this historical Codex materialization; it is not a model-authored PatchSpec.

```bash
npm run compiler:recorded
npm run compiler:validate
npm run experiment:baseline -- --check
npm run p1:vertical-slice -- --check
npm run verify
npm run verify:claim
```

The default hero exits `20` (`UNKNOWN`), correctly. Public codes are `0 PASS`, `10 FAIL`, `20 UNKNOWN`, `30 invalid input/schema`, and `40 runtime ERROR`.

No production system is contacted. Replay artifacts retain no raw prompts, raw manifests, credentials, chain of thought, held-out payloads, scenario labels, or runtime ground truth. Model, Codex, human-review, and deterministic-verdict provenance remain distinct.
