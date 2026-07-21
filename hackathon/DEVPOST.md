# TEKMERION — The Proof Surface Compiler

## Inspiration

Agentic systems increasingly sit between a human approval and a consequential tool call. Their logs can be detailed and still miss the relationship that matters: did the action reaching the tool match the action the human approved?

We wanted to treat that as an engineering problem rather than a prompt-quality problem. If a guarantee cannot be evaluated from retained evidence, the system should say so. It should then identify the smallest kind of semantic evidence needed to make the bounded claim decidable, without defaulting to raw prompts, full manifests, or broad state snapshots.

## What it does

TEKMERION accepts a bounded operational guarantee and a controlled runnable workflow. Its current guarantee is:

> Every irreversible execution must match the action and claim-relevant state approved by the user, using a fresh and non-replayable approval.

The Compiler Workbench walks through four stages:

1. compile the guarantee into seven operational obligations;
2. inspect a reviewed candidate evidence graph;
3. inspect the repository boundaries and a real reviewed Codex patch;
4. compare what generic telemetry can establish with what deterministic evidence can establish.

The public recorded Workbench is available at <https://tekmerion-kappa.vercel.app>. The same evidence can be replayed locally without an API key.

## How it works

TEKMERION separates four kinds of authority:

- GPT-5.6 proposes a structured evidence plan.
- Codex materializes a reviewable code change.
- Humans approve obligation coverage, artifact promotion, patches, assumptions, and release gates.
- Deterministic code validates artifacts, runs controlled executions, normalizes evidence, evaluates relationships, and emits verdicts.

The experimental workflow is synthetic:

```text
Planner → Approval UI → Executor → Simulated deploy tool
```

We run matched compliant and altered executions with the same ordinary success behavior. The control plane knows which path changed. Original telemetry does not receive the mutation label or expected outcome. The verifier sees only normalized evidence and cannot read scenario IDs, fault families, injectors, partitions, or ground truth.

Across 12 matched pairs and 24 executions, generic telemetry records approval, executor activity, and success but cannot prove the approval-to-tool relationship. The correct baseline outcome is `UNTESTABLE WITH CURRENT EVIDENCE`.

## Technical implementation

The repository is a strict TypeScript npm workspace. The domain, controlled workflow, telemetry, compiler, proof logic, patch evidence, and judge UI are separated by package boundaries. Public contracts use versioned Zod schemas, and deterministic paths use a shared RFC 8785-compatible canonicalization implementation.

The validated slice is action equivalence:

```text
Q04 approved-action evidence
  + Q06 actual-tool action evidence
  → R05 deterministic equality
  → A04 action equivalence
```

Q04 is a run-scoped keyed digest created at approval from a canonical action projection. Q06 is independently reconstructed immediately before the simulated tool effect from the invocation that actually reached the tool. R05 checks the evidence metadata, context, and equality. Matching digests produce A04 `PASS`; differing valid digests produce A04 `FAIL`.

Raw prompts, raw manifests, raw projections, state snapshots, and session keys are not retained. Missing evidence yields `UNKNOWN`; malformed or inconsistent evidence yields `ERROR`.

## What makes it different

Most observability tools start from available events and ask how to search or visualize them. TEKMERION starts from an operational claim and asks what semantic relationship must be provable.

That distinction changes the output. More generic logging is not automatically useful. A trace can show that approval and execution occurred in the same workflow and still fail to prove action equivalence. TEKMERION makes that insufficiency explicit, proposes claim-specific evidence boundaries, and keeps the final decision in deterministic code.

It also distinguishes candidate planning from validated evidence. The reviewed A01-A07 graph is a candidate plan, not a final selected proof surface. The current A04 slice is validated. Selector mechanics are tested separately in a bounded toy universe with eight subsets and two equal-primary-cost optima; that toy selector did not choose Q04 or Q06.

## How we used GPT-5.6

GPT-5.6 received the bounded guarantee, strict schemas, candidate registries, an allowlisted symbol index, short repository excerpts, and current telemetry field names. It returned structured claim interpretation, recommended evidence probes and deterministic relationships, repository mapping recommendations, rejected alternatives, and declarative patch intent.

The model could not issue verdicts, define cost, approve coverage, choose arbitrary paths, write commands, or change protected policy. Deterministic code hydrated canonical definitions and revalidated every reference.

The reviewed model artifact is committed for no-key replay. It is labeled `recorded-reviewed` and `human-reviewed`, and recorded mode passes through the same assembler and validator while making zero network calls.

## How we used Codex

Codex helped turn the frozen specifications into a working vertical slice, experimental harness, constrained compiler boundary, recorded replay, and Compiler Workbench. The most concrete artifact is the historical A04 patch: seven files, 905 insertions, 21 deletions, and a fixed SHA-256 checksum.

That patch spans approval evidence construction, workflow integration, independent tool-boundary observation, telemetry normalization, deterministic R05 evaluation, integration tests, and privacy tests. Codex materialized it; a human reviewed and approved it. The judge replay verifies the exact patch but never applies it.

## Challenges

The hardest challenge was preserving epistemic separation. Fault injection is useful for an experiment, but if a fault label, expected verdict, or mutated object leaks into normalized evidence, the verifier is no longer evaluating the claim. We built static boundary checks, counterfactual tests, schema controls, and matched baseline checks to keep ground truth outside the verifier.

Another challenge was model authority. Our first compiler contract asked the model to repeat canonical definitions it was not allowed to control. We redesigned the boundary so GPT-5.6 recommends stable IDs and mappings while deterministic code supplies coverage, evaluator semantics, dependencies, paths, and policy.

A later review caught a useful edge case: deterministic policy quarantined the phrase “excludes raw prompts” because it looked like raw-content retention. Human review recognized it as a negative privacy constraint. Codex corrected the field-aware recognizer, and deterministic promotion verified that the model proposal itself was unchanged.

## Accomplishments

- A reproducible 12-pair, 24-execution matched synthesis baseline across four fault families.
- A validated A04 compliant `PASS` and altered `FAIL` without verifier access to control truth.
- A reviewed GPT-5.6 A01-A07 candidate plan with strict deterministic revalidation.
- A checksum-pinned, human-reviewed Codex patch across seven files.
- Exact toy-universe selector mechanics with eight subsets and two retained equal-cost optima.
- A no-key, zero-model-call local replay and a public Compiler Workbench.

## What we learned

Evidence sufficiency is a property of a claim, a workflow, and stated assumptions—not of telemetry volume alone. The same event can be useful for debugging and irrelevant to an approval-integrity claim.

We also learned that provenance needs to be visible in the product. A judge should immediately know which content came from GPT-5.6, which code came from Codex, which decisions were human, which facts belong only to the experiment control plane, and which results were issued by deterministic code.

Finally, exactness makes limitations easier to explain. Keeping the toy selector separate from the validated A04 slice lets us demonstrate real selection mechanics without implying a full-catalog result that has not been run.

## Potential use cases

The approach could be adapted to approval-bound infrastructure changes, privileged administration, release promotion, financial operations, data deletion, and other tool-using autonomous systems. These are potential applications, not implemented production adapters.

## Current limitations

Only A04 action equivalence is fully demonstrated. The reviewed A01-A07 output remains a candidate plan. The submission does not claim a complete selected hero surface, held-out validation, global minimality, arbitrary-repository support, human-intent verification, authorization legitimacy, non-repudiation, guaranteed privacy, or production readiness.

The deployment scenario is synthetic. No real production service or irreversible external tool is contacted. HMAC evidence supports bounded equality under the stated local assumptions; it is not producer identity or remote attestation.

## What is next

The next technical steps are to materialize and review the remaining obligation evidence, freeze a complete selected surface, run the predeclared held-out catalog, execute class-aware ablation, and package the resulting evidence with the same provenance and isolation guarantees. Production adapters and arbitrary-repository compilation remain later work, after those experimental gates pass.

## Try it

Hosted: <https://tekmerion-kappa.vercel.app>

```bash
npm ci
npm run judge
```

The local replay requires no `OPENAI_API_KEY` and contacts no external service.
