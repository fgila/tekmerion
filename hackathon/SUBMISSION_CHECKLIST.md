# TEKMERION Submission Checklist

Unchecked items are pending. This checklist must not be used as evidence that an unrun command or unfinished artifact exists.

## P0 repository and governance

- [x] Repository is located at `/home/gila/code/tekmerion`.
- [x] Original specification commit `50370ff` is preserved by `spec-v1.1`.
- [x] Runtime pin commit `1a924f5` is present.
- [x] Corrected specification commit `ce7cfce` is preserved by `spec-v1.1.1`.
- [x] Human hierarchy and `CanonicalActionProjection` decisions are recorded.
- [x] Pre-existing product research and concept development are disclosed.
- [x] README and governance/submission files make no implementation-result claim.
- [x] K0 secret scan and scope validations have been run by Codex.
- [x] Scanner traversal remediation and its isolated contract suite passed.
- [x] Human has reviewed and approved the complete P0 diff at K0.
- [x] Approved P0 files are committed in the atomic P0 checkpoint.
- [x] P0 is complete; P1 has not started.

## Environment

- [x] Reference platform is Ubuntu 24.04 LTS under WSL2.
- [x] Reference runtime is Node.js `24.15.0` and npm `11.12.1` through explicit nvm activation.
- [x] Non-login WSL may resolve to system Node.js 18/npm 9; no global shell or system Node replacement is required.
- [ ] Clean-clone installation and validation have been rehearsed after implementation exists.

## Implementation and validation — future

- [ ] P1 vertical slice passes K1.
- [ ] FF01–FF04 scenario and leakage gates pass.
- [ ] Live and recorded GPT-5.6 paths are validated and labeled.
- [ ] Exact selector oracle, equal-cost class, tie-break, and verifier truth table pass.
- [ ] Synthesis, held-out, ablation, privacy, behavior, and performance gates pass.
- [ ] PatchSpec/Codex/human-review path passes.
- [ ] Judge UI and no-key replay pass.
- [ ] Full release command set passes.
- [ ] No unresolved secret or raw-content finding remains.
- [ ] Final limitations and assumptions are documented.

## Submission assets — future

- [ ] Final README is complete.
- [ ] Judge guide reflects the implemented path.
- [ ] Demo script matches observed behavior.
- [ ] Video is recorded, reviewed, uploaded, and accessible.
- [ ] Screenshots are captured from the validated build.
- [ ] Devpost copy contains only verified claims.
- [ ] Repository and judge access work for a non-owner.
- [ ] Required primary Codex Session ID is captured through the approved submission workflow.
- [ ] Official rules, deadline, rights, and availability are rechecked.

## Final authorization

- [ ] Human approves the release commit and submission.
