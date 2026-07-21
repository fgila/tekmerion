# TEKMERION Recording Script

## Recording target

- Expected runtime: approximately 2:40; never exceed 3:00.
- Record the public Compiler Workbench at <https://tekmerion-kappa.vercel.app> or the identical local replay from `npm run judge`.
- Narration below is exact. Do not read long identifiers, paths, digests, or code aloud.
- Use only real Workbench states and clicks. The GPT-5.6 artifact and Codex patch are recorded and reviewed, not generated live during the video.

## 0:00-0:20 — Problem and guarantee

**Workbench state:** Initial Workbench screen with the hero, input guarantee, output summary, and four-stage rail visible.

**Action:** Hold the initial state. At the end of the segment, click **Compile the guarantee** once.

**Visual emphasis:** Frame the hero and the input/output explanation together. Do not zoom into identifiers.

> An autonomous system can report that approval was received and a deployment succeeded while still sending the tool something different from what the human approved. TEKMERION addresses that evidence gap. We start with one bounded guarantee: every irreversible execution must match the approved action and relevant state, using a fresh, non-replayable approval. This replay is synthetic and contacts no production service.

## 0:20-0:50 — GPT-5.6 candidate proof plan

**Workbench state:** Stage 1, **Compile the guarantee**.

**Action:** Let the seven obligations and authority boundary settle on screen, then click **Inspect the proof plan** at approximately 0:47.

**Visual emphasis:** Briefly emphasize the A01-A07 row and the **GPT-5.6 CANDIDATE PLAN** badge.

> GPT-5.6 translated the guarantee into a reviewed candidate evidence plan: seven obligations covering approval context, action equivalence, state, freshness, and single use. It recommended bounded probes, deterministic relationships, repository mappings, and rejected privacy-heavy alternatives. It did not write a verdict or choose a final proof surface. Deterministic policy validated the artifact, and a human approved its promotion into recorded replay.

## 0:50-1:15 — Candidate plan, validated slice, and selector boundary

**Workbench state:** Stage 2, **Inspect the proof plan**.

**Action:** Scroll from the evidence graph to the side-by-side validated and candidate panels, then to selector mechanics. Click **Materialize the validated slice** at approximately 1:13.

**Visual emphasis:** Keep the graph direction visible: obligation, deterministic relationship, required evidence. Pause on A04, then show the toy-selector badge without drawing a visual connection to A04.

> The full A01-to-A07 graph is still a candidate plan. The validated slice is narrower: approved-action evidence plus independently observed tool-action evidence feeds a deterministic equality check for action equivalence. Separately, a toy universe tested selector mechanics by evaluating eight subsets and retaining two equal-cost optima. That toy test did not select this A04 slice, and no full-catalog selection is claimed.

## 1:15-1:45 — Repository boundaries and Codex patch

**Workbench state:** Stage 3, **Materialize the validated slice**.

**Action:** Move across the repository boundary map, reveal the concise diff excerpt, then open patch provenance briefly. Click **Verify the capability change** at approximately 1:43.

**Visual emphasis:** Show human-readable boundary names first. Keep the seven-file statistic and one real diff excerpt visible; do not read paths or checksums aloud.

> After human review, Codex materialized the A04 implementation across five runtime boundaries plus tests in seven files. It added approval-side evidence, independent tool-boundary evidence, normalization, deterministic evaluation, and privacy and integration tests. The Workbench shows the real recorded diff and checksum-backed Git provenance. Codex produced the reviewable patch, but a human approved it; replay verifies the patch and never applies it.

## 1:45-2:20 — Before and after deterministic evidence

**Workbench state:** Stage 4, **Verify the capability change**, with the synthetic scenario and before/after comparison visible.

**Action:** Pause on the synthetic-scenario disclosure, then move from **BEFORE** to **AFTER** and reveal both execution results.

**Visual emphasis:** First frame the identical ordinary success logs. Then emphasize **APPROVED ACTION EXECUTED** and **APPROVAL DRIFT DETECTED**; keep digest reason codes secondary.

> Before instrumentation, both matched executions report approval, executor activity, and success. Those logs prove activity, not approval fidelity, so the verifier correctly returns insufficient evidence. After instrumentation, bounded keyed digests capture what was approved and what reached the actual tool. Matching evidence produces an A04 pass. A changed tool invocation produces an A04 fail. Deterministic code reaches both results without reading scenario labels or expected outcomes.

## 2:20-2:45 — Authority, value, and honest scope

**Workbench state:** Stage 4 lower section with verifier authority, full-hero status, and evidence provenance.

**Action:** Scroll once from **The deterministic verifier issues the result** to the not-yet-evaluated hero boundary. End without another click.

**Visual emphasis:** Hold the authority statement, then the status taxonomy. Finish on the Workbench, not a terminal.

> The authority split is the product: GPT-5.6 proposes evidence, Codex materializes reviewed code, humans control approval and scope, and deterministic code decides. Today, action equivalence, the matched baseline, recorded artifacts, and replay are validated. The wider guarantee remains a candidate plan; held-out validation, full-surface selection, and global minimality are not claimed. TEKMERION does not simply add more telemetry. It compiles the bounded evidence the operational claim requires.
