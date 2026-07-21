import type { JudgeReplayData } from "../lib/judge-data.ts";
import {
  BASELINE_LOG_ITEMS,
  PRESENTATION_SCENARIO,
  effectiveInvocationVersion,
} from "./workbench-model.ts";
import { StatusBadge } from "./workbench-ui.tsx";

const APPROVAL_FIELDS = [
  ["Change request", "changeRequest"],
  ["Service", "service"],
  ["Environment", "environment"],
  ["Approved version", "version"],
  ["Replicas", "replicas"],
  ["Strategy", "strategy"],
  ["Approved by", "approvedBy"],
] as const;

const ACTION_FIELDS = [
  ["Change request", "changeRequest"],
  ["Service", "service"],
  ["Environment", "environment"],
  ["Version", "version"],
  ["Replicas", "replicas"],
  ["Strategy", "strategy"],
] as const;

function ApprovalObject() {
  return (
    <table className="data-table approval-object">
      <caption>Complete reference approval object</caption>
      <tbody>
        {APPROVAL_FIELDS.map(([label, key]) => (
          <tr key={key}>
            <th scope="row">{label}</th>
            <td>{PRESENTATION_SCENARIO[key]}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function BaselineRuns() {
  return (
    <div className="baseline-runs">
      {["COMPLIANT RUN", "ALTERED RUN"].map((label) => (
        <article key={label}>
          <header>{label}</header>
          <ol>
            {BASELINE_LOG_ITEMS.map((item) => (
              <li key={item}>
                <span aria-hidden="true">✓</span>
                <strong>{item}</strong>
              </li>
            ))}
          </ol>
        </article>
      ))}
    </div>
  );
}

function SelectedRun({
  data,
  kind,
}: Readonly<{
  data: JudgeReplayData;
  kind: "compliant" | "altered";
}>) {
  const compliant = kind === "compliant";
  const actualAction = {
    ...PRESENTATION_SCENARIO,
    version: effectiveInvocationVersion(kind),
  };
  return (
    <article
      className={
        compliant
          ? "selected-run selected-run--match"
          : "selected-run selected-run--drift"
      }
    >
      <header>
        <span>{compliant ? "COMPLIANT EXECUTION" : "ALTERED EXECUTION"}</span>
        <span
          className={
            compliant
              ? "machine-result machine-result--pass"
              : "machine-result machine-result--fail"
          }
        >
          A04 {compliant ? data.selected.compliantA04 : data.selected.ff01A04}
        </span>
      </header>
      <dl>
        {ACTION_FIELDS.map(([label, key]) => (
          <div key={key}>
            <dt>{label}</dt>
            <dd>{actualAction[key]}</dd>
          </div>
        ))}
      </dl>
      <p className="evidence-equation">
        approved-action evidence {compliant ? "=" : "≠"} actual-tool evidence
      </p>
      <h4>
        {compliant ? "APPROVED ACTION EXECUTED" : "APPROVAL DRIFT DETECTED"}
      </h4>
      <small>
        {compliant ? data.selected.compliantReason : data.selected.ff01Reason}
      </small>
    </article>
  );
}

function ProvenanceDetails({ data }: Readonly<{ data: JudgeReplayData }>) {
  return (
    <details className="technical-details provenance-details">
      <summary>
        <span>EVIDENCE AND PROVENANCE</span>
        <small>Recorded sources, counts and limits</small>
      </summary>
      <div className="provenance-grid">
        <dl>
          <div>
            <dt>Reviewed model</dt>
            <dd>
              {data.compiler.returnedModel} · {data.compiler.recordedStatus}
            </dd>
          </div>
          <div>
            <dt>Response</dt>
            <dd>{data.compiler.responseId}</dd>
          </div>
          <div>
            <dt>Semantic artifact digest</dt>
            <dd>{data.compiler.outputDigest}</dd>
          </div>
          <div>
            <dt>Codex patch checksum</dt>
            <dd>{data.patch.checksum}</dd>
          </div>
        </dl>
        <dl>
          <div>
            <dt>P1 result source</dt>
            <dd>{data.sources.p1}</dd>
          </div>
          <div>
            <dt>P2 baseline</dt>
            <dd>
              {data.catalog.pairCount} pairs / {data.catalog.executionCount}{" "}
              executions
            </dd>
          </div>
          <div>
            <dt>Fault families</dt>
            <dd>
              FF01–FF04 · {Object.values(data.catalog.familyCounts).join(" / ")}
            </dd>
          </div>
          <div>
            <dt>Replay mode</dt>
            <dd>Recorded · no key · localhost only</dd>
          </div>
        </dl>
      </div>
      <ul className="limitations">
        <li>Evidence integrity is assumed.</li>
        <li>Human mental intent is not proved.</li>
        <li>Minimality is bounded to a declared universe and cost model.</li>
        <li>Held-out and complete full-hero validation are not claimed.</li>
      </ul>
    </details>
  );
}

export function VerifyStage({ data }: Readonly<{ data: JudgeReplayData }>) {
  return (
    <div className="stage-stack verify-stage">
      <section className="reference-execution">
        <header>
          <div>
            <span className="console-kicker">
              SYNTHETIC RECORDED DEPLOYMENT SCENARIO
            </span>
            <h3>Approval integrity for an autonomous deployment.</h3>
          </div>
          <p>
            No real production service or irreversible external tool was
            contacted.
          </p>
        </header>
        <div className="reference-execution__body">
          <ApprovalObject />
          <div className="execution-boundary">
            <span>APPROVAL</span>
            <b aria-hidden="true">→</b>
            <span>AUTONOMOUS WORKFLOW</span>
            <b aria-hidden="true">→</b>
            <span>ACTUAL TOOL</span>
          </div>
        </div>
      </section>

      <div className="before-after">
        <section className="evidence-state evidence-state--before">
          <header>
            <span>BEFORE</span>
            <div>
              <h3>
                Generic telemetry proves activity and success, but not approval
                fidelity.
              </h3>
              <StatusBadge tone="pending">
                CURRENT EVIDENCE CANNOT DECIDE
              </StatusBadge>
            </div>
          </header>
          <BaselineRuns />
          <p className="evidence-state__explanation">
            The logs record activity and success, but not the relationship
            between the approved action and the action received by the tool.
          </p>
        </section>

        <section className="evidence-state evidence-state--after">
          <header>
            <span>AFTER</span>
            <div>
              <h3>VALIDATED ACTION-EQUIVALENCE EVIDENCE</h3>
              <StatusBadge tone="validated">VALIDATED</StatusBadge>
            </div>
          </header>
          <p className="evidence-state__statement">
            Bounded evidence proves whether the approved action reached the
            actual tool.
          </p>
          <div className="selected-runs">
            <SelectedRun data={data} kind="compliant" />
            <SelectedRun data={data} kind="altered" />
          </div>
        </section>
      </div>

      <aside className="verifier-authority">
        <span aria-hidden="true">≠</span>
        <div>
          <strong>The deterministic verifier issues the result.</strong>
          <p>The model does not.</p>
        </div>
      </aside>

      <section className="hero-result">
        <StatusBadge tone="pending">NOT YET EVALUATED</StatusBadge>
        <h3>
          FULL HERO GUARANTEE — NOT YET EVALUATED AS A COMPLETE SELECTED SURFACE
        </h3>
        <p>
          A04 action equivalence is validated. A complete selected surface for
          A01–A07, held-out validation and global minimality are not claimed.
        </p>
      </section>

      <ProvenanceDetails data={data} />
    </div>
  );
}
