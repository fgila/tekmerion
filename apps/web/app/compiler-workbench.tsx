"use client";

import { useEffect, useRef, useState } from "react";

import type { JudgeReplayData } from "../lib/judge-data.ts";
import { CompileStage, IntroStage } from "./workbench-compile.tsx";
import { MaterializeStage } from "./workbench-materialize.tsx";
import {
  WORKBENCH_ACTIONS,
  advanceWorkbenchStage,
  type WorkbenchStage,
} from "./workbench-model.ts";
import { InspectStage } from "./workbench-selector.tsx";
import { PipelineRail, StatusLegend } from "./workbench-ui.tsx";
import { VerifyStage } from "./workbench-verify.tsx";

function WorkbenchPanel({
  data,
  headingRef,
  stage,
}: Readonly<{
  data: JudgeReplayData;
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  stage: WorkbenchStage;
}>) {
  if (stage === 0) return <IntroStage guarantee={data.guarantee} />;

  const titles: Readonly<Record<Exclude<WorkbenchStage, 0>, string>> = {
    1: "Compile the guarantee",
    2: "Inspect the proof plan",
    3: "Materialize the validated slice",
    4: "Verify the capability change",
  };

  return (
    <section
      className={"workbench-stage workbench-stage--" + String(stage)}
      aria-labelledby="workbench-stage-title"
      data-workbench-stage={stage}
    >
      <header className="workbench-stage__heading">
        <p className="console-kicker">
          STAGE {String(stage).padStart(2, "0")} / 04
        </p>
        <h2 id="workbench-stage-title" ref={headingRef} tabIndex={-1}>
          {titles[stage]}
        </h2>
      </header>
      {stage === 1 ? <CompileStage data={data} /> : null}
      {stage === 2 ? <InspectStage data={data} /> : null}
      {stage === 3 ? <MaterializeStage data={data} /> : null}
      {stage === 4 ? <VerifyStage data={data} /> : null}
    </section>
  );
}

export function CompilerWorkbench({
  data,
}: Readonly<{ data: JudgeReplayData }>) {
  const [stage, setStage] = useState<WorkbenchStage>(0);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus();
  }, [stage]);

  function advance(): void {
    const next = advanceWorkbenchStage(stage);
    if (next !== undefined) setStage(next);
  }

  const action = WORKBENCH_ACTIONS[stage];

  return (
    <>
      <a className="skip-link" href="#compiler-workbench">
        Skip to compiler workbench
      </a>
      <header className="masthead">
        <a className="brand" href="#top" id="top" aria-label="TEKMERION home">
          <b aria-hidden="true">T</b>
          <span>
            <strong>TEKMERION</strong>
            <small>PROOF SURFACE COMPILER</small>
          </span>
        </a>
        <p className="mode-label">
          <i aria-hidden="true" />
          RECORDED / NO-KEY / LOCAL REPLAY
        </p>
      </header>

      <main>
        <section className="hero" aria-labelledby="hero-title">
          <div>
            <p className="console-kicker">
              APPROVAL INTEGRITY FOR AUTONOMOUS EXECUTION
            </p>
            <h1 id="hero-title">
              Compile an operational guarantee into evidence your system can
              verify.
            </h1>
          </div>
          <p className="hero__definition">
            Compiles operational guarantees into the bounded evidence and
            deterministic relationships required to evaluate them.
          </p>
        </section>

        <StatusLegend />

        <section
          className="compiler-workbench"
          id="compiler-workbench"
          aria-label="Interactive proof surface compiler workbench"
        >
          <div className="sr-only" aria-live="polite" aria-atomic="true">
            Workbench stage {String(stage)} of 4.
          </div>
          <PipelineRail stage={stage} />
          <div className="workbench-canvas">
            <WorkbenchPanel data={data} headingRef={headingRef} stage={stage} />
            {action === undefined ? null : (
              <button
                className="primary-action"
                type="button"
                onClick={advance}
              >
                <span>{action}</span>
                <b aria-hidden="true">→</b>
              </button>
            )}
          </div>
        </section>
      </main>

      <footer className="page-footer">
        <p>
          Recorded artifacts · deterministic local replay · no production action
        </p>
        <code>{data.compiler.outputDigest.slice(0, 26)}…</code>
      </footer>
    </>
  );
}
