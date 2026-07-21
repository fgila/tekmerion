# TEKMERION - Devpost Draft

## What it is

TEKMERION compiles a bounded operational guarantee into semantic evidence requirements. Its Build Week wedge is approval-bound execution for a local simulated deployment workflow:

> Every irreversible execution must match the action and claim-relevant state approved by the user, using a fresh and non-replayable approval.

GPT-5.6 proposes structured candidates. Codex materializes reviewed changes. Deterministic code runs scenarios, normalizes evidence, evaluates predicates, and emits verdicts.

## Try the no-key replay

```bash
npm ci
npm run judge
```

Open [http://127.0.0.1:3000/](http://127.0.0.1:3000/), or run `env -u OPENAI_API_KEY npm run judge:check`.

The committed replay shows a 12-pair FF01-FF04 synthesis catalog; matched baseline evidence leaving the hero `UNKNOWN`; a reviewed recorded GPT-5.6 artifact; the exact reviewed historical Codex patch for A04; deterministic A04 `PASS` and `FAIL`; and an explicit full-hero `UNKNOWN`.

Generic traces can hide semantic divergence. TEKMERION treats that as an evidence gap rather than guessing. For A04, a session-scoped HMAC digest is captured at approval and independently reconstructed at the tool boundary. Raw action manifests and prompts are not retained. Deterministic R05 separates controlled compliant and drift worlds.

The GPT-5.6 boundary excludes negative controls, raw-content designs, code, commands, paths, verdicts, costs, and unsupported proof claims. Recorded replay uses the same assembler/validator and makes zero network calls. The historical Codex patch is pinned by commits and SHA-256 and labeled `Codex-materialized` / `human-reviewed`; Codex does not approve itself.

## Implemented

P0 governance; P1 matched baseline and A04 slice; P2 exact synthesis baseline; P3A constrained compiler boundary; P3B reviewed recorded artifact and deterministic promotion; local no-key judge replay; recorded Codex patch checksum/provenance.

## Not implemented or claimed

No selected canonical A01-A07 surface, executable held-out validation, full-hero minimality/ablation, EvidencePackage, benchmark, live judge-time model call, production integration, universal proof, intent verification, authorization legitimacy, tamper-proof evidence, guaranteed privacy, global minimum, or full-hero `TESTABLE UNDER STATED ASSUMPTIONS`.

The server is localhost-only and contacts no production system. Exports retain no raw prompts/manifests, credentials, chain of thought, held-out payloads, labels, or ground truth. Product research predated implementation. Repository URL, video, screenshots, and session metadata remain portal tasks.
