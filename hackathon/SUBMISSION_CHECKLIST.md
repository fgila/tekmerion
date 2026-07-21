# TEKMERION Submission Checklist

Unchecked items are pending and are not evidence of completion.

## Completed

- [x] P0 governance, runtime, dependency, privacy, and threat-model foundation.
- [x] P1 matched baseline and validated A04 PASS/FAIL slice; hero remains UNKNOWN.
- [x] P1 toy selector is not presented as canonical/global.
- [x] P2 has 12 pairs, 24 executions, three per FF01-FF04 family, with leakage/isolation controls.
- [x] Held-out payloads remain absent and isolated.
- [x] P3A strict GPT-5.6 proposal boundary remains outside verdicts.
- [x] P3B exact reviewed proposal promotion and zero-network replay.
- [x] Judge page covers claim, blindness, model artifact, patch, verdicts, catalog, assumptions, and limits.
- [x] Server is localhost-only and removes `OPENAI_API_KEY`.
- [x] Historical patch commits and checksum are verified.
- [x] No dependency or lockfile change for replay.

## Judge artifacts

- [x] reviewed model fixture
- [x] recorded patch and metadata
- [x] strict loader and no-key automated check
- [x] responsive page with text/symbol status
- [ ] final screenshot and video
- [ ] repository URL and Build Week session ID

## Final closeout

- [x] `npm ci`
- [x] `npm run compiler:recorded`
- [x] `npm run compiler:validate`
- [x] `npm run judge:check`
- [x] `npm run format:check`
- [x] `npm run lint -- --max-warnings=0`
- [x] `npm run typecheck`
- [x] `npm run test:privacy`
- [x] `npm run verify:ground-truth-isolation`
- [x] `npm run verify:held-out-isolation`
- [x] `npm run experiment:baseline -- --check`
- [x] `npm run p1:vertical-slice -- --check`
- [x] `npm run verify`
- [x] `npm run build`
- [x] `npm run scan:secrets`
- [x] `npm audit --omit=dev --audit-level=high`
- [x] `npm run validate`
- [x] `git diff --check`
- [ ] in-app browser visual/responsive check
- [ ] exact replay commit pushed to main
- [ ] clean tree and `HEAD == origin/main`

The replay may claim P3B and the A04 slice, but must keep the A01-A07 hero UNKNOWN. Do not claim a selected full-hero surface, held-out result, EvidencePackage, full-hero minimality, universal correctness, or full-hero `TESTABLE UNDER STATED ASSUMPTIONS`.
