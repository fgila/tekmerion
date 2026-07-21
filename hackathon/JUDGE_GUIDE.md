# TEKMERION Judge Guide

## Fastest path

Open the hosted Compiler Workbench:

<https://tekmerion-kappa.vercel.app>

Health endpoint:

<https://tekmerion-kappa.vercel.app/api/health>

No application sign-in or OpenAI API key is required. The Workbench presents committed recorded artifacts; it does not make a live model call or contact a production system.

## What to look for

The four-stage Workbench answers four questions:

1. **Compile:** What obligations make the approval guarantee operational?
2. **Inspect:** Which evidence and deterministic relationships did GPT-5.6 propose, and what is validated now?
3. **Materialize:** Where did Codex change the repository, and what did a human approve?
4. **Verify:** Why do generic success logs remain insufficient, and how does bounded evidence produce deterministic A04 results?

The persistent status taxonomy is important:

| Status                        | Meaning                                                                                                                       |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| **VALIDATED**                 | A04 action equivalence, the synthesis baseline, reviewed artifacts, and deterministic replay                                  |
| **CANDIDATE PLAN**            | Reviewed GPT-5.6 A01-A07 evidence proposal; not a final selected surface                                                      |
| **SELECTOR MECHANICS TESTED** | Eight subsets and two equal-primary-cost optima in a bounded toy universe; not the source of Q04/Q06                          |
| **NOT YET EVALUATED**         | Complete proof-surface selection across A01-A07, held-out validation, global minimality, and arbitrary-repository compilation |

## Two-minute review

1. On the opening screen, read the guarantee and the responsibility line: GPT-5.6 proposes, Codex materializes, humans review, deterministic code decides.
2. Click **Compile the guarantee**. The reviewed model artifact decomposes the guarantee into A01-A07 but does not issue a verdict.
3. Click **Inspect the proof plan**. Follow the graph from obligation to deterministic relationship to required evidence. Compare the candidate A01-A07 plan with the validated `Q04 + Q06 → R05 → A04` slice. Review the toy selector separately.
4. Click **Materialize the validated slice**. Inspect the five runtime boundaries plus tests, one real diff excerpt, and patch provenance.
5. Click **Verify the capability change**. Compare the matched ordinary success logs with the instrumented results: compliant A04 `PASS`, altered A04 `FAIL`, full hero `UNKNOWN`.

## Local replay

Reference environment: Ubuntu 24.04 LTS under WSL2, Node.js `24.15.0`, npm `11.12.1`.

```bash
cd /home/gila/code/tekmerion
source "$HOME/.nvm/nvm.sh"
nvm use --silent 24.15.0
npm ci
npm run judge
```

Open <http://127.0.0.1:3000/>. Stop the server with Ctrl+C.

`npm run judge` validates committed fixtures, builds the Workbench, removes `OPENAI_API_KEY` from the server environment, binds only to `127.0.0.1`, and loads recorded evidence. No cloud account, database, Docker service, Collector, or outbound request is required.

## Automated evidence checks

```bash
npm run judge:check
npm run compiler:recorded
npm run p1:vertical-slice -- --check
```

Expected results:

```text
Replay mode: recorded-reviewed / no API key / zero network
Baseline A04: UNKNOWN / UNTESTABLE WITH CURRENT EVIDENCE
Selected compliant A04: PASS
Selected altered A04: FAIL
Hero: UNKNOWN
Toy selector: 8 subsets, 2 equal-cost optima
```

`judge:check` builds and starts the production server on an ephemeral localhost port, verifies HTTP 200, validates the patch checksum, and confirms localhost-only network behavior.

## Evidence provenance

- Reviewed GPT-5.6 artifact: [`fixtures/model/claim-compiler-reviewed.json`](../fixtures/model/claim-compiler-reviewed.json)
- Model output digest: `sha256:2d8ae65a16dbe1c4063368f3cf7275d57b692ad66402c033a79bbdd03096d879`
- Recorded Codex patch: [`fixtures/patches/p1a-to-p1b-a04.patch`](../fixtures/patches/p1a-to-p1b-a04.patch)
- Patch metadata: [`fixtures/patches/p1a-to-p1b-a04.json`](../fixtures/patches/p1a-to-p1b-a04.json)
- Patch commits: `116aa306eafd90eda1493e7b4c624962796b24d3` to `7fad2b81d893dddae168c163295ec6cfa30cf337`
- Patch checksum: `sha256:0ed595131c430b35e32cb90594b35acdf36fcb555e1ee4f1975709c66509a6bf`
- Patch provenance: `Codex-materialized` / `human-reviewed`

The replay verifies the patch and never applies it.

## Epistemic boundary

The synthetic experiment can display what actually reached the tool. That scenario ground truth is isolated from original telemetry and the deterministic verifier.

Original telemetry records ordinary workflow stages and success. It does not retain the relationship between the approved action and the effective tool action. The verifier receives normalized evidence only and cannot read scenario labels, fault families, injectors, partitions, presentation order, or expected results.

## Privacy and safety

- No real production service or irreversible external tool is contacted.
- Retained evidence excludes raw prompts, raw action manifests, projections, state snapshots, credentials, session keys, and control labels.
- Run-scoped HMAC digests are bounded equality evidence, not identity, authorization, attestation, or non-repudiation proof.
- The full A01-A07 hero remains `UNKNOWN`; no model output decides a verdict.

## More detail

- [Technical overview](../docs/TECHNICAL_OVERVIEW.md)
- [Exact recording script](DEMO_SCRIPT.md)
- [Build evidence](BUILD_EVIDENCE.md)
- [Submission checklist](SUBMISSION_CHECKLIST.md)

Primary P3/Workbench Codex Session ID: `019f83f4-e371-7510-9afd-fd48c000c6f9`

Secondary P0-P2 Codex Session ID: `019f7964-931e-7e33-88bf-0ae61c0c8bb8`
