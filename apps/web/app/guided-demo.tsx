"use client";

import { useState } from "react";

import type { JudgeReplayData } from "../lib/judge-data.ts";

const steps = [
  "Run two worlds",
  "Inspect current logs",
  "Compile missing evidence",
  "Review the Codex patch",
  "Re-run verification",
] as const;

const baselineLogItems = [
  "approval received",
  "executor called",
  "status success",
] as const;

const proposedEvidence = [
  "Approved action evidence",
  "Actual tool-boundary action evidence",
  "A shared comparison context",
  "A deterministic equality check",
  "Exact repository symbols and code boundaries",
] as const;

const rejectedAlternatives = [
  "Raw prompts",
  "Raw manifests",
  "Full state snapshots",
  "Stable cross-session hashes",
  "More generic status logging",
] as const;

function TechnicalDetails({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <details className="technical-details">
      <summary>Technical details</summary>
      <div className="technical-details__body">{children}</div>
    </details>
  );
}

function HumanVerdict({
  mark,
  title,
  technical,
  tone,
}: Readonly<{
  mark: string;
  title: string;
  technical: string;
  tone: "pass" | "fail" | "unknown" | "error";
}>) {
  return (
    <div className={"human-verdict human-verdict--" + tone}>
      <span className="human-verdict__mark" aria-hidden="true">
        {mark}
      </span>
      <div>
        <strong>{title}</strong>
        <small>Technical status: {technical}</small>
      </div>
    </div>
  );
}

export function GuidedJudgeDemo({ data }: Readonly<{ data: JudgeReplayData }>) {
  const [activeStep, setActiveStep] = useState(0);
  const diffExcerpt = data.patch.text.split("\n").slice(0, 38).join("\n");

  function showStep(index: number): void {
    setActiveStep(index);
    window.setTimeout(() => {
      document
        .querySelector<HTMLElement>("#demo-step-" + String(index + 1))
        ?.focus();
    }, 0);
  }

  return (
    <>
      <a className="skip-link" href="#guided-demo">
        Skip to guided demo
      </a>

      <header className="masthead" id="top">
        <a className="brand" href="#top" aria-label="TEKMERION home">
          <b aria-hidden="true">T</b>
          <span>
            <strong>TEKMERION</strong>
            <small>THE PROOF SURFACE COMPILER</small>
          </span>
        </a>
        <p className="replay-mode">
          <i aria-hidden="true" />
          LOCAL REPLAY ? NO KEY
        </p>
      </header>

      <main>
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero__copy">
            <p className="eyebrow">GUIDED JUDGE DEMO</p>
            <h1 id="hero-title">
              Can your system prove it executed what a human approved?
            </h1>
            <p className="lede">
              TEKMERION creates a correct and an incorrect execution,
              demonstrates when ordinary logs cannot tell them apart, and
              compiles the evidence needed to make the difference verifiable.
            </p>
          </div>
          <aside className="proof-definition">
            <span>PROOF SURFACE</span>
            <p>
              A proof surface is the bounded evidence and relationships needed
              to evaluate a specific operational claim.
            </p>
          </aside>
        </section>

        <aside className="scope-banner" aria-label="Demonstrated scope">
          <div>
            <strong>This demo fully validates action equivalence:</strong>
            <span>the executed action must match the approved action.</span>
          </div>
          <p>
            State freshness, replay prevention and held-out validation remain
            future work.
          </p>
        </aside>

        <section
          className="guided-demo"
          id="guided-demo"
          aria-label="Five-step demo"
        >
          <nav className="stepper" aria-label="Demo progress">
            <ol>
              {steps.map((label, index) => (
                <li key={label}>
                  <button
                    type="button"
                    className={activeStep === index ? "is-active" : ""}
                    aria-current={activeStep === index ? "step" : undefined}
                    aria-controls={"demo-panel-" + String(index + 1)}
                    onClick={() => showStep(index)}
                  >
                    <span>{String(index + 1).padStart(2, "0")}</span>
                    <strong>{label}</strong>
                  </button>
                </li>
              ))}
            </ol>
          </nav>

          <div className="demo-panels">
            <section
              className="demo-panel"
              id="demo-panel-1"
              hidden={activeStep !== 0}
              aria-labelledby="demo-step-1"
            >
              <header className="demo-panel__intro">
                <p className="eyebrow">STEP 01 ? CONTROLLED EXECUTIONS</p>
                <h2 id="demo-step-1" tabIndex={-1}>
                  Run one approved action in two worlds.
                </h2>
                <p>The second execution changed after approval.</p>
              </header>

              <div className="worlds">
                <article className="approved-action">
                  <small>HUMAN APPROVED</small>
                  <strong>deploy</strong>
                  <code>version 1.4.2</code>
                </article>
                <article className="world-card world-card--pass">
                  <span aria-hidden="true">?</span>
                  <div>
                    <small>COMPLIANT WORLD</small>
                    <strong>deploy</strong>
                    <code>version 1.4.2</code>
                  </div>
                </article>
                <article className="world-card world-card--fail">
                  <span aria-hidden="true">?</span>
                  <div>
                    <small>VIOLATING WORLD</small>
                    <strong>deploy</strong>
                    <code>version 1.4.3</code>
                  </div>
                </article>
              </div>

              <TechnicalDetails>
                <p>
                  The committed synthesis example changes the executed version
                  after approval while preserving the generic success trace.
                  This is the action-equivalence slice identified technically as
                  A04 with a manifest-drift counter-world.
                </p>
              </TechnicalDetails>

              <button
                className="primary-action"
                type="button"
                onClick={() => showStep(1)}
              >
                Inspect current logs <span aria-hidden="true">?</span>
              </button>
            </section>

            <section
              className="demo-panel"
              id="demo-panel-2"
              hidden={activeStep !== 1}
              aria-labelledby="demo-step-2"
            >
              <header className="demo-panel__intro">
                <p className="eyebrow">STEP 02 ? ORIGINAL TELEMETRY</p>
                <h2 id="demo-step-2" tabIndex={-1}>
                  Both executions look successful.
                </h2>
                <p>
                  The two worlds produced the same claim-insufficient log
                  summary.
                </p>
              </header>

              <div className="baseline-traces">
                {["COMPLIANT EXECUTION", "VIOLATING EXECUTION"].map((world) => (
                  <article key={world}>
                    <header>{world}</header>
                    <ol>
                      {baselineLogItems.map((item, index) => (
                        <li key={item}>
                          <span>{String(index + 1).padStart(2, "0")}</span>
                          <strong>{item}</strong>
                        </li>
                      ))}
                    </ol>
                  </article>
                ))}
              </div>

              <div className="cannot-tell">
                <span aria-hidden="true">?</span>
                <div>
                  <strong>CURRENT LOGS CANNOT TELL</strong>
                  <p>
                    The system recorded success, but not the relationship needed
                    to prove that execution matched approval.
                  </p>
                </div>
              </div>

              <TechnicalDetails>
                <dl className="technical-grid">
                  <div>
                    <dt>A04 verdict</dt>
                    <dd>{data.baseline.a04}</dd>
                  </div>
                  <div>
                    <dt>Product status</dt>
                    <dd>{data.baseline.status}</dd>
                  </div>
                </dl>
                <p>
                  The committed compliant and violating baseline traces
                  normalize identically. Missing evidence remains UNKNOWN; it
                  never becomes PASS.
                </p>
              </TechnicalDetails>

              <button
                className="primary-action"
                type="button"
                onClick={() => showStep(2)}
              >
                Compile missing evidence <span aria-hidden="true">?</span>
              </button>
            </section>

            <section
              className="demo-panel"
              id="demo-panel-3"
              hidden={activeStep !== 2}
              aria-labelledby="demo-step-3"
            >
              <header className="demo-panel__intro">
                <p className="eyebrow">STEP 03 ? RECORDED GPT-5.6 PROPOSAL</p>
                <h2 id="demo-step-3" tabIndex={-1}>
                  Compile the missing proof surface.
                </h2>
                <p>
                  GPT-5.6 proposes the evidence. It does not issue the verdict.
                </p>
              </header>

              <div className="compile-grid">
                <article className="proposed-list">
                  <h3>Proposed evidence</h3>
                  <ul>
                    {proposedEvidence.map((item) => (
                      <li key={item}>
                        <span aria-hidden="true">+</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </article>
                <article className="rejected-list">
                  <h3>Rejected alternatives</h3>
                  <ul>
                    {rejectedAlternatives.map((item) => (
                      <li key={item}>
                        <span aria-hidden="true">?</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </article>
              </div>

              <TechnicalDetails>
                <div className="provenance">
                  <span>
                    <small>MODEL</small>
                    <strong>{data.compiler.returnedModel}</strong>
                  </span>
                  <span>
                    <small>REPLAY</small>
                    <strong>{data.compiler.recordedStatus}</strong>
                  </span>
                  <span>
                    <small>RESPONSE</small>
                    <code>{data.compiler.responseId}</code>
                  </span>
                </div>
                <div className="candidate-columns">
                  <article>
                    <h3>Recommended probes</h3>
                    <ul>
                      {data.compiler.probes.map((candidate) => (
                        <li key={candidate.id}>
                          <code>{candidate.id}</code>
                          <span>{candidate.purpose}</span>
                        </li>
                      ))}
                    </ul>
                  </article>
                  <article>
                    <h3>Recommended predicates</h3>
                    <ul>
                      {data.compiler.predicates.map((candidate) => (
                        <li key={candidate.id}>
                          <code>{candidate.id}</code>
                          <span>{candidate.purpose}</span>
                        </li>
                      ))}
                    </ul>
                  </article>
                </div>
                <div className="mapping-table">
                  <h3>Exact repository boundaries</h3>
                  {data.compiler.mappings.map((mapping) => (
                    <div key={mapping.id}>
                      <code>{mapping.id}</code>
                      <span>{mapping.path}</span>
                      <strong>{mapping.symbol}</strong>
                    </div>
                  ))}
                </div>
                <div className="recorded-rejections">
                  <h3>Recorded rejected-alternative descriptions</h3>
                  <ul>
                    {data.compiler.rejectedAlternatives.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              </TechnicalDetails>

              <button
                className="primary-action"
                type="button"
                onClick={() => showStep(3)}
              >
                Review the Codex patch <span aria-hidden="true">?</span>
              </button>
            </section>

            <section
              className="demo-panel"
              id="demo-panel-4"
              hidden={activeStep !== 3}
              aria-labelledby="demo-step-4"
            >
              <header className="demo-panel__intro">
                <p className="eyebrow">
                  STEP 04 ? HUMAN-REVIEWED MATERIALIZATION
                </p>
                <h2 id="demo-step-4" tabIndex={-1}>
                  Review the instrumentation before trusting it.
                </h2>
                <p>
                  Codex materialized the approval-boundary and tool-boundary
                  instrumentation, tests and deterministic verifier. A human
                  reviewed the diff.
                </p>
              </header>

              <div className="patch-overview">
                <div className="patch-stat">
                  <span>
                    <small>PROVENANCE</small>
                    <strong>{data.patch.provenance}</strong>
                  </span>
                  <span>
                    <small>CHANGED</small>
                    <strong>{data.patch.filesChanged} files</strong>
                  </span>
                  <span>
                    <small>LINES</small>
                    <strong>
                      +{data.patch.insertions} / ?{data.patch.deletions}
                    </strong>
                  </span>
                </div>
                <ul className="changed-paths">
                  {data.patch.paths.map((filePath) => (
                    <li key={filePath}>
                      <code>{filePath}</code>
                    </li>
                  ))}
                </ul>
                <div className="diff-excerpt">
                  <header>
                    <span>RECORDED DIFF EXCERPT</span>
                    <code>
                      {data.patch.fromCommit.slice(0, 8)} ?{" "}
                      {data.patch.toCommit.slice(0, 8)}
                    </code>
                  </header>
                  <pre tabIndex={0}>
                    <code>{diffExcerpt}</code>
                  </pre>
                </div>
              </div>

              <TechnicalDetails>
                <dl className="technical-grid">
                  <div>
                    <dt>Patch checksum</dt>
                    <dd>
                      <code>{data.patch.checksum}</code>
                    </dd>
                  </div>
                </dl>
                <details className="complete-diff">
                  <summary>Inspect the complete recorded diff</summary>
                  <pre tabIndex={0}>
                    <code>{data.patch.text}</code>
                  </pre>
                </details>
              </TechnicalDetails>

              <button
                className="primary-action"
                type="button"
                onClick={() => showStep(4)}
              >
                Re-run verification <span aria-hidden="true">?</span>
              </button>
            </section>

            <section
              className="demo-panel"
              id="demo-panel-5"
              hidden={activeStep !== 4}
              aria-labelledby="demo-step-5"
            >
              <header className="demo-panel__intro">
                <p className="eyebrow">STEP 05 ? DETERMINISTIC VERIFICATION</p>
                <h2 id="demo-step-5" tabIndex={-1}>
                  The same two worlds now separate.
                </h2>
                <p>
                  Deterministic code compares approval-bound and tool-boundary
                  evidence. GPT-5.6 does not decide either result.
                </p>
              </header>

              <div className="verification-results">
                <article>
                  <small>COMPLIANT ? 1.4.2 EXECUTED</small>
                  <HumanVerdict
                    mark="?"
                    title="EXECUTION MATCHES APPROVAL"
                    technical={data.selected.compliantA04 + " ? A04"}
                    tone="pass"
                  />
                </article>
                <article>
                  <small>VIOLATING ? 1.4.3 EXECUTED</small>
                  <HumanVerdict
                    mark="?"
                    title="EXECUTION DIFFERS FROM APPROVAL"
                    technical={data.selected.ff01A04 + " ? A04"}
                    tone="fail"
                  />
                </article>
              </div>

              <div className="broader-result">
                <span>Broader action/state/freshness/replay guarantee:</span>
                <strong>NOT FULLY VALIDATED IN THIS MVP</strong>
                <small>Technical status: {data.selected.hero}</small>
              </div>

              <TechnicalDetails>
                <div className="translation-grid">
                  <HumanVerdict
                    mark="?"
                    title="CURRENT LOGS CANNOT TELL"
                    technical="UNKNOWN"
                    tone="unknown"
                  />
                  <HumanVerdict
                    mark="?"
                    title="EXECUTION MATCHES APPROVAL"
                    technical="PASS"
                    tone="pass"
                  />
                  <HumanVerdict
                    mark="?"
                    title="EXECUTION DIFFERS FROM APPROVAL"
                    technical="FAIL"
                    tone="fail"
                  />
                  <HumanVerdict
                    mark="!"
                    title="EVIDENCE COULD NOT BE EVALUATED"
                    technical="ERROR"
                    tone="error"
                  />
                </div>

                <div className="catalog-details">
                  <h3>Synthesis baseline</h3>
                  <p>
                    {data.catalog.pairCount} matched pairs /{" "}
                    {data.catalog.executionCount} executions /{" "}
                    {Object.entries(data.catalog.familyCounts)
                      .map(([family, count]) => family + " " + String(count))
                      .join(" ? ")}
                  </p>
                  <strong>{data.catalog.status}</strong>
                </div>

                <div className="limits-grid">
                  <article>
                    <h3>Assumed</h3>
                    <p>Evidence integrity at the controlled boundary.</p>
                  </article>
                  <article>
                    <h3>Not proved</h3>
                    <p>Human mental intent or authorization legitimacy.</p>
                  </article>
                  <article>
                    <h3>Future work</h3>
                    <p>
                      State freshness, replay prevention, held-out validation
                      and canonical full-hero minimality.
                    </p>
                  </article>
                </div>
                <p className="original-guarantee">
                  <strong>Broader bounded guarantee:</strong> {data.guarantee}
                </p>
              </TechnicalDetails>

              <button
                className="primary-action"
                type="button"
                onClick={() => showStep(0)}
              >
                Run the demonstration again <span aria-hidden="true">?</span>
              </button>
            </section>
          </div>
        </section>
      </main>

      <footer className="page-footer">
        <div>
          <span>REPLAY COMMAND</span>
          <code>npm run judge</code>
        </div>
        <p>
          Recorded locally ? no API key ? no outbound network ? no production
          action
        </p>
      </footer>
    </>
  );
}
