import type { JudgeReplayData } from "../lib/judge-data.ts";
import { OBLIGATIONS } from "./workbench-model.ts";
import {
  CodeMappingList,
  EvidenceGraph,
  RejectedAlternatives,
} from "./workbench-plan.tsx";
import { StatusBadge } from "./workbench-ui.tsx";

function ValidatedSlice() {
  return (
    <article className="slice-panel slice-panel--validated">
      <header>
        <StatusBadge tone="validated">VALIDATED PROOF SLICE</StatusBadge>
        <span>A04 · Q04 + Q06 → R05</span>
      </header>
      <div className="proof-chain" aria-label="Validated A04 proof chain">
        <div>
          <strong>Q04</strong>
          <span>approved-action evidence</span>
        </div>
        <b aria-hidden="true">+</b>
        <div>
          <strong>Q06</strong>
          <span>actual-tool action evidence</span>
        </div>
        <b aria-hidden="true">→</b>
        <div>
          <strong>R05</strong>
          <span>deterministic action equality</span>
        </div>
        <b aria-hidden="true">→</b>
        <div>
          <strong>A04</strong>
          <span>action equivalence</span>
        </div>
      </div>
      <p>
        This is the only fully materialized and deterministically verified
        obligation in the current MVP.
      </p>
    </article>
  );
}

function CandidateScope() {
  return (
    <article className="slice-panel slice-panel--candidate">
      <header>
        <StatusBadge tone="candidate">CANDIDATE PLAN</StatusBadge>
        <span>NOT YET FULLY SELECTED</span>
      </header>
      <div className="candidate-span">
        {OBLIGATIONS.map((obligation) => (
          <span
            className={obligation.id === "A04" ? "is-validated" : ""}
            key={obligation.id}
          >
            {obligation.id}
          </span>
        ))}
      </div>
      <h4>A01–A07 remains a reviewed proposal, not a selected surface.</h4>
      <p>
        GPT-5.6 supplied candidate evidence and repository mappings. The
        complete full-catalog selection and validation work has not run.
      </p>
    </article>
  );
}

function CoverageMatrix({ data }: Readonly<{ data: JudgeReplayData }>) {
  return (
    <details className="technical-details coverage-details">
      <summary>
        <span>CANDIDATE COVERAGE PLAN</span>
        <small>Expand the reviewed A/Q/R mapping</small>
      </summary>
      <div className="table-scroll">
        <table>
          <caption>
            Candidate coverage plan from the reviewed compiler artifact
          </caption>
          <thead>
            <tr>
              <th scope="col">Obligation</th>
              <th scope="col">Candidate relationship</th>
              <th scope="col">Required evidence</th>
              <th scope="col">Current status</th>
            </tr>
          </thead>
          <tbody>
            {OBLIGATIONS.map((obligation) => {
              const mapping = data.compiler.obligationMappings.find(
                (entry) => entry.obligationId === obligation.id,
              );
              const predicates = mapping?.predicateIds ?? [];
              const probes = predicates.flatMap(
                (id) =>
                  data.compiler.predicates.find(
                    (predicate) => predicate.id === id,
                  )?.requiredProbeIds ?? [],
              );
              return (
                <tr key={obligation.id}>
                  <th scope="row">
                    {obligation.id} · {obligation.label}
                  </th>
                  <td>{predicates.join(" + ")}</td>
                  <td>{probes.join(" + ")}</td>
                  <td>
                    {obligation.id === "A04"
                      ? "Validated slice"
                      : "Candidate plan"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </details>
  );
}

function SelectorMechanics({ data }: Readonly<{ data: JudgeReplayData }>) {
  return (
    <section className="selector-panel" aria-labelledby="selector-title">
      <header>
        <div>
          <StatusBadge tone="mechanics">
            SELECTOR MECHANICS TESTED IN A TOY UNIVERSE
          </StatusBadge>
          <h3 id="selector-title">
            The algorithm is tested; the full catalog is not selected.
          </h3>
        </div>
        <div className="selector-metrics" aria-label="Toy selector metrics">
          <span>
            <strong>{data.selector.consideredSubsets}</strong>
            toy subsets evaluated
          </span>
          <span>
            <strong>{data.selector.optimalClassCount}</strong>
            equal-primary-cost optima retained
          </span>
        </div>
      </header>
      <ul className="mechanics-list">
        {[
          "Exhaustive bounded subset evaluation",
          "Dependency closure",
          "Coverage constraints",
          "Lexicographic primary cost",
          "Complete equal-primary-cost class",
          "Deterministic tie breaking",
        ].map((item) => (
          <li key={item}>
            <span aria-hidden="true">✓</span>
            {item}
          </li>
        ))}
      </ul>
      <p className="selector-caveat">
        The toy universe validates selector mechanics. It is not the final
        full-catalog selection result and did not select Q04 + Q06 from the full
        Q01–Q12 / R01–R10 universe.
      </p>
      <code>
        representative {data.selector.representativePredicateIds.join(" + ")} /{" "}
        {data.selector.representativeProbeIds.join(" + ")} · dependency closure{" "}
        {data.selector.dependencyClosure.join(" + ")}
      </code>
    </section>
  );
}

export function InspectStage({ data }: Readonly<{ data: JudgeReplayData }>) {
  return (
    <div className="stage-stack">
      <EvidenceGraph data={data} />
      <div className="two-column">
        <CodeMappingList data={data} />
        <RejectedAlternatives data={data} />
      </div>
      <aside className="model-authority">
        <strong>
          The model proposes bounded evidence and repository mappings.
        </strong>
        <p>
          Deterministic code retains authority over coverage, selection and
          verdicts.
        </p>
      </aside>
      <div className="slice-comparison">
        <ValidatedSlice />
        <CandidateScope />
      </div>
      <SelectorMechanics data={data} />
      <CoverageMatrix data={data} />
      <aside className="not-evaluated">
        <StatusBadge tone="pending">NOT YET EVALUATED</StatusBadge>
        <p>
          Full-hero selection, held-out validation and global minimality remain
          outside the completed MVP evidence.
        </p>
      </aside>
    </div>
  );
}
