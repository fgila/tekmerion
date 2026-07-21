import type { JudgeReplayData } from "../lib/judge-data.ts";
import { OBLIGATIONS, REJECTED_ALTERNATIVE_LABELS } from "./workbench-model.ts";
import { StatusBadge } from "./workbench-ui.tsx";

const PLAN_GROUPS = [
  { label: "A01–A03", obligations: ["A01", "A02", "A03"], predicate: "R09" },
  { label: "A04", obligations: ["A04"], predicate: "R05" },
  { label: "A05", obligations: ["A05"], predicate: "R06" },
  { label: "A06", obligations: ["A06"], predicate: "R07" },
  { label: "A07", obligations: ["A07"], predicate: "R08" },
] as const;

export function EvidenceGraph({ data }: Readonly<{ data: JudgeReplayData }>) {
  return (
    <section className="evidence-graph" aria-labelledby="evidence-graph-title">
      <header>
        <div>
          <span className="console-kicker">REVIEWED EVIDENCE GRAPH</span>
          <h3 id="evidence-graph-title">
            Obligations connect to deterministic relationships and probes.
          </h3>
        </div>
        <StatusBadge tone="candidate">CANDIDATE PLAN</StatusBadge>
      </header>
      <div className="evidence-graph__rows">
        {PLAN_GROUPS.map((group) => {
          const predicate = data.compiler.predicates.find(
            (candidate) => candidate.id === group.predicate,
          );
          return (
            <article
              className={
                group.label === "A04"
                  ? "graph-row graph-row--validated"
                  : "graph-row"
              }
              key={group.predicate}
            >
              <div className="graph-node graph-node--obligation">
                <span>OBLIGATION</span>
                <strong>{group.label}</strong>
                <small>
                  {group.obligations
                    .map(
                      (id) =>
                        OBLIGATIONS.find((obligation) => obligation.id === id)
                          ?.label ?? id,
                    )
                    .join(" · ")}
                </small>
              </div>
              <span className="graph-arrow" aria-hidden="true">
                →
              </span>
              <div className="graph-node graph-node--predicate">
                <span>RELATIONSHIP</span>
                <strong>{group.predicate}</strong>
                <small>{predicate?.purpose ?? "Reviewed predicate"}</small>
              </div>
              <span className="graph-arrow" aria-hidden="true">
                →
              </span>
              <div className="graph-node graph-node--probe">
                <span>EVIDENCE</span>
                <strong>
                  {predicate?.requiredProbeIds.join(" + ") ?? "Reviewed probes"}
                </strong>
                <small>Bounded candidate evidence</small>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export function CodeMappingList({ data }: Readonly<{ data: JudgeReplayData }>) {
  const mappingGroups = [
    ["Approval context", ["M01"]],
    ["Approved-action projection", ["M02"]],
    ["Approval ledger", ["M03"]],
    ["Workflow boundary", ["M04"]],
    ["Actual tool boundary", ["M05"]],
    ["Claim-relevant state projection", ["M06"]],
    ["Telemetry observer / exporter", ["M08", "M09"]],
    ["Deterministic evaluator", ["M10", "M11"]],
  ] as const;

  return (
    <section className="mapping-panel" aria-labelledby="mapping-title">
      <header>
        <span className="console-kicker">RECOMMENDED CODE MAPPINGS</span>
        <h3 id="mapping-title">Where the candidate evidence would live.</h3>
      </header>
      <ol>
        {mappingGroups.map(([label, ids]) => {
          const mappings = ids
            .map((id) =>
              data.compiler.mappings.find((mapping) => mapping.id === id),
            )
            .filter((mapping) => mapping !== undefined);
          return (
            <li key={label}>
              <span>{label}</span>
              <div>
                {mappings.map((mapping) => (
                  <code key={mapping.id}>
                    {mapping.id} · {mapping.path} · {mapping.symbol}
                  </code>
                ))}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

export function RejectedAlternatives({
  data,
}: Readonly<{ data: JudgeReplayData }>) {
  return (
    <section className="rejected-panel" aria-labelledby="rejected-title">
      <header>
        <span className="console-kicker">REJECTED ALTERNATIVES</span>
        <h3 id="rejected-title">
          More data is not automatically better proof.
        </h3>
      </header>
      <ul>
        {data.compiler.rejectedAlternatives.map((alternative) => (
          <li key={alternative.id}>
            <span aria-hidden="true">×</span>
            <div>
              <strong>
                {REJECTED_ALTERNATIVE_LABELS[alternative.id] ?? alternative.id}
              </strong>
              <small>{alternative.description}</small>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
