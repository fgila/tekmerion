import type { JudgeReplayData } from "../lib/judge-data.ts";
import { StatusBadge } from "./workbench-ui.tsx";

function RepositoryMap({ data }: Readonly<{ data: JudgeReplayData }>) {
  const mappingPath = (id: string) =>
    data.compiler.mappings.find((mapping) => mapping.id === id)?.path ??
    "Recorded mapping unavailable";
  const testPaths = data.patch.paths.filter((path) =>
    path.startsWith("tests/"),
  );
  const nodes = [
    {
      label: "APPROVAL BOUNDARY",
      paths: [mappingPath("M02")],
      status: "PATCHED",
    },
    {
      label: "WORKFLOW",
      paths: [mappingPath("M04")],
      status: "PATCHED",
    },
    {
      label: "ACTUAL TOOL BOUNDARY",
      paths: [mappingPath("M05")],
      status: "REFERENCE BOUNDARY · UNCHANGED IN RECORDED PATCH",
    },
    {
      label: "TELEMETRY",
      paths: [
        data.patch.paths.find((path) => path.endsWith("/normalize.ts")) ??
          "packages/telemetry/src/normalize.ts",
      ],
      status: "PATCHED",
    },
    {
      label: "VERIFIER",
      paths: [mappingPath("M11")],
      status: "PATCHED",
    },
    {
      label: "TESTS",
      paths: testPaths,
      status: "PATCHED",
    },
  ] as const;

  return (
    <section className="repository-map" aria-labelledby="repository-map-title">
      <header>
        <div>
          <StatusBadge tone="validated">
            RECORDED CODE MATERIALIZATION
          </StatusBadge>
          <h3 id="repository-map-title">
            The validated A04 slice spans five runtime boundaries plus tests
            across seven files.
          </h3>
        </div>
        <p>
          {data.patch.filesChanged} files · +{data.patch.insertions} / −
          {data.patch.deletions}
        </p>
      </header>
      <div className="repository-map__flow">
        {nodes.map((node, index) => (
          <div className="repository-map__step" key={node.label}>
            <article>
              <span>{node.label}</span>
              {node.paths.map((path) => (
                <code key={path}>{path}</code>
              ))}
              <small>{node.status}</small>
            </article>
            {index < nodes.length - 1 ? <b aria-hidden="true">→</b> : null}
          </div>
        ))}
      </div>
    </section>
  );
}

function PatchEvidence({ data }: Readonly<{ data: JudgeReplayData }>) {
  return (
    <div className="patch-grid">
      <section className="diff-panel" aria-labelledby="diff-title">
        <header>
          <span className="console-kicker">REAL RECORDED DIFF EXCERPT</span>
          <h3 id="diff-title">Human-approved R05 coverage boundary.</h3>
        </header>
        <pre>
          <code>{data.patch.excerpt}</code>
        </pre>
      </section>
      <aside className="materialization-provenance">
        <ol>
          <li>
            <span>01</span>
            <p>
              <strong>GPT-5.6</strong> compiled the evidence requirement.
            </p>
          </li>
          <li>
            <span>02</span>
            <p>
              <strong>Codex</strong> materialized the reviewed implementation.
            </p>
          </li>
          <li>
            <span>03</span>
            <p>
              <strong>A human</strong> approved the patch.
            </p>
          </li>
          <li>
            <span>04</span>
            <p>
              <strong>Deterministic code</strong> evaluates the result.
            </p>
          </li>
        </ol>
        <details className="technical-details">
          <summary>
            <span>PATCH PROVENANCE</span>
            <small>Git history and checksum</small>
          </summary>
          <dl>
            <div>
              <dt>From</dt>
              <dd>{data.patch.fromCommit}</dd>
            </div>
            <div>
              <dt>To</dt>
              <dd>{data.patch.toCommit}</dd>
            </div>
            <div>
              <dt>Checksum</dt>
              <dd>{data.patch.checksum}</dd>
            </div>
            <div>
              <dt>Review</dt>
              <dd>{data.patch.provenance}</dd>
            </div>
          </dl>
        </details>
      </aside>
    </div>
  );
}

export function MaterializeStage({
  data,
}: Readonly<{ data: JudgeReplayData }>) {
  return (
    <div className="stage-stack">
      <RepositoryMap data={data} />
      <PatchEvidence data={data} />
    </div>
  );
}
