import type { ReactNode } from "react";

import {
  PIPELINE_STAGES,
  STATUS_TAXONOMY,
  activePipelineIndex,
  type WorkbenchStage,
} from "./workbench-model.ts";

export function StatusBadge({
  children,
  tone,
}: Readonly<{
  children: ReactNode;
  tone: "validated" | "candidate" | "mechanics" | "pending";
}>) {
  return (
    <span className={"status-badge status-badge--" + tone}>{children}</span>
  );
}

export function StatusLegend() {
  return (
    <section className="status-legend" aria-label="Workbench status taxonomy">
      {STATUS_TAXONOMY.map((status) => (
        <div className="status-legend__item" key={status.label}>
          <StatusBadge tone={status.tone}>{status.label}</StatusBadge>
          <p>{status.description}</p>
        </div>
      ))}
    </section>
  );
}

export function PipelineRail({ stage }: Readonly<{ stage: WorkbenchStage }>) {
  const activeIndex = activePipelineIndex(stage);

  return (
    <nav className="pipeline-rail" aria-label="Compiler workbench pipeline">
      <ol>
        {PIPELINE_STAGES.map((item, index) => {
          const complete = stage > 1 && index < activeIndex;
          const active = index === activeIndex;
          return (
            <li
              className={
                complete
                  ? "pipeline-step is-complete"
                  : active
                    ? "pipeline-step is-active"
                    : "pipeline-step"
              }
              aria-current={active ? "step" : undefined}
              key={item.number}
            >
              <span className="pipeline-step__number">{item.number}</span>
              <div>
                <strong>{item.label}</strong>
                <small>{complete ? "Complete" : item.summary}</small>
              </div>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
