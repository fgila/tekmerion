# TEKMERION Submission Checklist

Unchecked items are manual submission tasks or checks that have not yet been completed.

## Release identity

- [x] Public Compiler Workbench: <https://tekmerion-kappa.vercel.app>
- [x] Health endpoint: <https://tekmerion-kappa.vercel.app/api/health>
- [x] Primary P3/Workbench Codex Session ID: `019f83f4-e371-7510-9afd-fd48c000c6f9`
- [x] Secondary P0-P2 Codex Session ID: `019f7964-931e-7e33-88bf-0ae61c0c8bb8`

## Product evidence

- [x] A04 proof chain is labeled `Q04 + Q06 → R05 → A04`.
- [x] Compliant A04 is `PASS`; altered A04 is `FAIL`.
- [x] Full A01-A07 hero remains `UNKNOWN`.
- [x] P2 contains 12 matched baseline pairs, 24 executions, and 3 pairs per FF01-FF04 family.
- [x] GPT-5.6 artifact is labeled `recorded-reviewed` / `human-reviewed`.
- [x] Codex patch is labeled `Codex-materialized` / `human-reviewed`.
- [x] Toy selector is described as 8 subsets and 2 equal-primary-cost optima.
- [x] Toy selector is not presented as the source of Q04 or Q06.
- [x] Complete A01-A07 selection, held-out validation, global minimality, and arbitrary-repository compilation remain not yet evaluated.

## Documentation package

- [x] README includes hosted and local judge paths, status taxonomy, roles, privacy, limits, artifacts, and both Session IDs.
- [x] Technical overview documents architecture, experiment boundaries, A04, selector mechanics, model and Codex provenance, privacy, use cases, and maturity.
- [x] Judge guide includes hosted, health, local, and automated paths.
- [x] Recording script contains exact narration and real Workbench actions within the three-minute limit.
- [x] Devpost story covers inspiration, implementation, differentiation, roles, challenges, lessons, use cases, limitations, and next steps.

## Release validation

- [ ] `npm run judge:fixtures`
- [ ] `npm run judge:check`
- [ ] `npm run compiler:recorded`
- [ ] `npm run p1:vertical-slice -- --check`
- [ ] `npm run format:check`
- [ ] `npm run lint -- --max-warnings=0`
- [ ] `npm run typecheck`
- [ ] `npm run scan:secrets`
- [ ] `git diff --check`
- [ ] Documentation-only scope confirmed.
- [ ] No temporary release draft remains.

## Manual submission tasks

- [ ] Record the final 2:30-2:45 Workbench video.
- [ ] Upload the video publicly.
- [ ] Add the public video URL to the Devpost submission form.
- [ ] Capture final screenshots at judge-readable resolution.
- [ ] Confirm the source repository is publicly accessible and its license is displayed correctly.
- [ ] Submit the final Devpost entry.

The video is still pending. No video URL is recorded in the repository.
