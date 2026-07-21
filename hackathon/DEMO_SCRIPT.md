# TEKMERION Demo Script

## Minimum no-key replay (about 2:40)

### 0:00-0:20 - Bounded guarantee

Open `npm run judge` at [http://127.0.0.1:3000/](http://127.0.0.1:3000/). Introduce one local simulated workflow and state that the replay is bounded and no-key.

### 0:20-0:45 - Evidence blindness

Show aligned compliant/violating five-stage traces. Generic evidence is matched, so deterministic evaluation returns `UNKNOWN`, never `PASS` from missing evidence.

### 0:45-1:15 - GPT-5.6 semantics

Show recorded/reviewed provenance, Q/R recommendations, mappings, and rejected alternatives. Deterministic code revalidates and assembles the artifact; the model cannot emit verdicts, costs, commands, source, or path policy.

### 1:15-1:45 - Codex materialization

Show the fixed commits, seven changed files, checksum, and diff. This exact historical P1A-to-P1B A04 patch is Codex-created and human-reviewed. Replay does not apply it; it is not a model PatchSpec.

### 1:45-2:10 - Deterministic outcomes

Show A04 baseline `UNKNOWN`, compliant `PASS`, FF01 `FAIL`, and full hero `UNKNOWN`. The verifier sees normalized evidence, not scenario labels, families, partitions, injectors, or expected results.

### 2:10-2:25 - Controlled catalog

Show 12 matched pairs and three-pair coverage for FF01-FF04. This is synthesis evidence; no held-out result is claimed.

### 2:25-2:40 - Honest boundary

End: "This replay reaches reviewed semantic compilation and one validated A04 slice. It does not establish a selected full-hero surface, held-out validation, or TESTABLE UNDER STATED ASSUMPTIONS for A01-A07."

Before recording run `env -u OPENAI_API_KEY npm run judge:check`, `npm run validate`, and `git status --short`. Disclose that research predated implementation and that GPT-5.6 artifacts, Codex changes, human decisions, control truth, and verifier output are distinct. Never describe recorded artifacts as live or the toy optimum as canonical/global.
