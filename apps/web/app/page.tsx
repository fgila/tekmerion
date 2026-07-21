import { loadJudgeReplayData } from "../lib/judge-data.ts";

function Badge({
  value,
  tone,
}: Readonly<{ value: string; tone: "pass" | "fail" | "unknown" }>) {
  const mark = tone === "pass" ? "✓" : tone === "fail" ? "×" : "?";
  return (
    <span className={"status status--" + tone}>
      <span aria-hidden="true">{mark}</span>
      {value}
    </span>
  );
}

export default function JudgeReplayPage() {
  const data = loadJudgeReplayData();
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to replay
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
          LOCAL REPLAY · NO KEY
        </p>
      </header>

      <main id="main-content">
        <section className="hero" aria-labelledby="hero-title">
          <div>
            <p className="eyebrow">JUDGE REPLAY / BOUNDED EVIDENCE</p>
            <h1 id="hero-title">
              Can your telemetry
              <br />
              <em>evaluate the guarantee?</em>
            </h1>
            <p className="lede">
              TEKMERION turns an operational claim into a reviewable evidence
              surface—then keeps the model out of the verdict.
            </p>
          </div>
          <aside className="guarantee">
            <span>OPERATIONAL GUARANTEE</span>
            <blockquote>“{data.guarantee}”</blockquote>
            <footer>
              <span>A01—A07</span>
              <span>approval-bound execution</span>
            </footer>
          </aside>
        </section>

        <nav className="beat-nav" aria-label="Replay chapters">
          {[
            ["01", "Claim", "#claim"],
            ["02", "Blindness", "#blindness"],
            ["03", "Compile", "#compile"],
            ["04", "Materialize", "#materialize"],
            ["05", "Verify", "#verify"],
            ["06", "Catalog", "#catalog"],
            ["07", "Limits", "#limits"],
          ].map(([number, label, href]) => (
            <a href={href} key={href}>
              <span>{number}</span>
              {label}
            </a>
          ))}
        </nav>

        <section className="chapter" id="claim" aria-labelledby="claim-title">
          <span className="chapter-number">01</span>
          <header className="chapter-intro">
            <p className="eyebrow">CLAIM BEFORE TELEMETRY</p>
            <h2 id="claim-title">A proof surface is more than a field list.</h2>
            <p>
              It is the selected predicate implementations and their exact probe
              dependency closure: bounded semantic evidence that can evaluate
              the declared claim.
            </p>
          </header>
          <div className="scope-grid">
            <article>
              <small>PRODUCT VISION</small>
              <strong>GPT-5.6 proposal</strong>
              <p>Candidate evidence for A01–A07.</p>
            </article>
            <article>
              <small>DEMONSTRATED</small>
              <strong>12 synthesis pairs</strong>
              <p>Generic telemetry is blind across FF01–FF04.</p>
            </article>
            <article className="accent">
              <small>VALIDATED SLICE</small>
              <strong>A04 action equivalence</strong>
              <p>UNKNOWN → PASS / FAIL.</p>
            </article>
            <article className="muted">
              <small>NOT COMPLETED</small>
              <strong>Full-hero + held-out</strong>
              <p>No full-hero TESTABLE claim.</p>
            </article>
          </div>
        </section>

        <section
          className="chapter"
          id="blindness"
          aria-labelledby="blindness-title"
        >
          <span className="chapter-number">02</span>
          <header className="chapter-intro">
            <p className="eyebrow">BASELINE BLINDNESS</p>
            <h2 id="blindness-title">Two different worlds. The same trace.</h2>
            <p>
              The compliant and FF01 manifest-drift runs retain the same five
              stages and generic fields. Current evidence cannot decide A04.
            </p>
          </header>
          <div className="traces">
            {[
              ["CONTROL WORLD", "Compliant execution", data.baseline.compliant],
              ["COUNTER-WORLD / FF01", "Manifest drift", data.baseline.ff01],
            ].map(([eyebrow, label, rows]) => (
              <article className="trace" key={label as string}>
                <header>
                  <small>{eyebrow as string}</small>
                  <strong>{label as string}</strong>
                </header>
                <ol>
                  {(rows as typeof data.baseline.compliant).map(
                    (row, index) => (
                      <li key={row.stage}>
                        <span>{String(index + 1).padStart(2, "0")}</span>
                        <div>
                          <strong>{row.stage}</strong>
                          <small>{row.name}</small>
                          <code>{row.fields.join(" · ")}</code>
                        </div>
                      </li>
                    ),
                  )}
                </ol>
              </article>
            ))}
          </div>
          <div className="blind-verdict">
            <Badge value={data.baseline.a04} tone="unknown" />
            <div>
              <strong>{data.baseline.status}</strong>
              <span>claim-specific action evidence is absent</span>
            </div>
          </div>
        </section>

        <section
          className="chapter"
          id="compile"
          aria-labelledby="compile-title"
        >
          <span className="chapter-number">03</span>
          <header className="chapter-intro">
            <p className="eyebrow">GPT-5.6 COMPILATION</p>
            <h2 id="compile-title">
              Semantics proposed. Authority constrained.
            </h2>
            <p>
              GPT-5.6 interpreted the claim and proposed bounded candidates.
              Registries, symbols, paths, coverage, costs and verdicts remain
              deterministic.
            </p>
          </header>
          <div className="provenance">
            <div>
              <small>REQUESTED</small>
              <strong>{data.compiler.requestedModel}</strong>
            </div>
            <div>
              <small>RETURNED</small>
              <strong>{data.compiler.returnedModel}</strong>
            </div>
            <div>
              <small>RESPONSE</small>
              <code>{data.compiler.responseId}</code>
            </div>
            <div>
              <small>REPLAY</small>
              <strong>{data.compiler.recordedStatus}</strong>
            </div>
          </div>
          <div className="candidate-grid">
            {[
              ["07", "Recommended probes", data.compiler.probes],
              ["05", "Recommended predicates", data.compiler.predicates],
            ].map(([count, title, candidates]) => (
              <article className="candidates" key={title as string}>
                <header>
                  <span>{count as string}</span>
                  <h3>{title as string}</h3>
                </header>
                <ul>
                  {(candidates as typeof data.compiler.probes).map(
                    (candidate) => (
                      <li key={candidate.id}>
                        <code>{candidate.id}</code>
                        <div>
                          <strong>{candidate.purpose}</strong>
                          <span>{candidate.obligations.join(" · ")}</span>
                        </div>
                      </li>
                    ),
                  )}
                </ul>
              </article>
            ))}
          </div>
          <article className="mappings">
            <h3>Obligation-to-symbol map</h3>
            {data.compiler.mappings.map((mapping) => (
              <div key={mapping.id}>
                <code>{mapping.id}</code>
                <span>{mapping.path}</span>
                <strong>{mapping.symbol}</strong>
              </div>
            ))}
          </article>
          <aside className="rejected">
            <header>
              <span aria-hidden="true">⊘</span>
              <h3>Rejected raw-content alternatives</h3>
            </header>
            <ul>
              {data.compiler.rejectedAlternatives.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </aside>
        </section>

        <section
          className="chapter"
          id="materialize"
          aria-labelledby="materialize-title"
        >
          <span className="chapter-number">04</span>
          <header className="chapter-intro">
            <p className="eyebrow">CODEX MATERIALIZATION</p>
            <h2 id="materialize-title">
              A real patch, recovered from Git history.
            </h2>
            <p>
              Codex materialized the P1B A04 proof surface. A human reviewed the
              patch. This is the exact sanitized historical diff—not code
              regenerated by GPT-5.6.
            </p>
          </header>
          <div className="patch-meta">
            <div>
              <small>PROVENANCE</small>
              <strong>{data.patch.provenance}</strong>
            </div>
            <div>
              <small>FILES</small>
              <strong>{data.patch.filesChanged}</strong>
            </div>
            <div>
              <small>LINES</small>
              <strong>
                +{data.patch.insertions} / −{data.patch.deletions}
              </strong>
            </div>
            <div>
              <small>CHECKSUM</small>
              <code>{data.patch.checksum.slice(0, 25)}…</code>
            </div>
          </div>
          <ul className="paths">
            {data.patch.paths.map((filePath) => (
              <li key={filePath}>
                <code>{filePath}</code>
              </li>
            ))}
          </ul>
          <details className="diff">
            <summary>Inspect the complete recorded diff</summary>
            <p>
              <code>{data.patch.fromCommit.slice(0, 10)}</code>
              <span>→</span>
              <code>{data.patch.toCommit.slice(0, 10)}</code>
            </p>
            <pre tabIndex={0}>
              <code>{data.patch.text}</code>
            </pre>
          </details>
        </section>

        <section className="chapter" id="verify" aria-labelledby="verify-title">
          <span className="chapter-number">05</span>
          <header className="chapter-intro">
            <p className="eyebrow">DETERMINISTIC VERIFICATION</p>
            <h2 id="verify-title">The model proposes. The verifier decides.</h2>
            <p>
              R05 compares independently captured approval-bound and
              tool-boundary digests. Uncovered obligations keep the hero honest.
            </p>
          </header>
          <div className="verdicts">
            <article className="pass">
              <small>SELECTED / COMPLIANT / A04</small>
              <Badge value={data.selected.compliantA04} tone="pass" />
              <p>{data.selected.compliantReason}</p>
            </article>
            <article className="fail">
              <small>SELECTED / FF01 / A04</small>
              <Badge value={data.selected.ff01A04} tone="fail" />
              <p>{data.selected.ff01Reason}</p>
            </article>
            <article className="unknown">
              <small>HERO / A01–A07</small>
              <Badge value={data.selected.hero} tone="unknown" />
              <p>UNCOVERED_OBLIGATIONS</p>
            </article>
          </div>
          <p className="bounded">
            <span>VALIDATED RESULT</span>A04 is testable in this selected slice.
            The full hero guarantee is not.
          </p>
        </section>

        <section
          className="chapter"
          id="catalog"
          aria-labelledby="catalog-title"
        >
          <span className="chapter-number">06</span>
          <header className="chapter-intro">
            <p className="eyebrow">SYNTHESIS CATALOG</p>
            <h2 id="catalog-title">
              {data.catalog.pairCount} matched pairs. Four fault families.
            </h2>
            <p>
              {data.catalog.executionCount} controlled executions demonstrate
              baseline blindness; every pair is untestable with generic
              telemetry.
            </p>
          </header>
          <div className="catalog">
            {Object.entries(data.catalog.familyCounts).map(
              ([family, count]) => (
                <div key={family}>
                  <strong>{family}</strong>
                  <p>
                    {Array.from({ length: count }, (_, index) => (
                      <span key={index}>PAIR {index + 1}</span>
                    ))}
                  </p>
                  <em>{count}/3</em>
                </div>
              ),
            )}
          </div>
          <div className="catalog-result">
            <Badge value="12 / 12 UNKNOWN" tone="unknown" />
            <strong>{data.catalog.status}</strong>
          </div>
        </section>

        <section
          className="chapter limits"
          id="limits"
          aria-labelledby="limits-title"
        >
          <span className="chapter-number">07</span>
          <header className="chapter-intro">
            <p className="eyebrow">ASSUMPTIONS + LIMITS</p>
            <h2 id="limits-title">
              What this replay does—and does not—establish.
            </h2>
          </header>
          <div className="limit-grid">
            <article>
              <h3>Assumed</h3>
              <ul>
                <li>Evidence integrity at the controlled boundary.</li>
                <li>Canonicalization and session-scoped digests.</li>
                <li>The declared clock and approval-ledger models.</li>
              </ul>
            </article>
            <article>
              <h3>Not proved</h3>
              <ul>
                <li>Human mental intent or authorization legitimacy.</li>
                <li>Tamper-proof evidence or universal correctness.</li>
                <li>A global minimum outside the bounded universe.</li>
              </ul>
            </article>
            <article>
              <h3>Explicitly unfinished</h3>
              <ul>
                <li>Final selected surface for A01–A07.</li>
                <li>Held-out validation and full-hero ablation.</li>
                <li>Canonical full-hero minimality and TESTABLE status.</li>
              </ul>
            </article>
          </div>
        </section>
      </main>

      <footer className="page-footer">
        <div>
          <span>REPLAY COMMAND</span>
          <code>npm run judge</code>
        </div>
        <p>
          Recorded locally · no API key · no outbound network · no production
          action
        </p>
      </footer>
    </>
  );
}
