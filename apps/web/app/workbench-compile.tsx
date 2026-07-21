import type { JudgeReplayData } from "../lib/judge-data.ts";
import { OBLIGATIONS } from "./workbench-model.ts";
import { StatusBadge } from "./workbench-ui.tsx";

export function IntroStage({ guarantee }: Readonly<{ guarantee: string }>) {
  return (
    <section className="launch-console" aria-labelledby="launch-title">
      <div className="launch-console__input">
        <div className="launch-console__label">
          <span>INPUT</span>
          <strong>Operational guarantee</strong>
        </div>
        <blockquote id="launch-title">{guarantee}</blockquote>
      </div>
      <div className="launch-console__output">
        <span>OUTPUT</span>
        <strong>
          Candidate evidence plan · reviewed patch · deterministic verification
        </strong>
      </div>
      <div
        className="launch-console__pipeline"
        aria-label="Compiler output path"
      >
        {[
          "Operational guarantee",
          "Obligations",
          "Candidate evidence",
          "Deterministic relationships",
          "Code boundaries",
          "Instrumentation patch",
          "Executable verification",
        ].map((item, index) => (
          <div className="pipeline-token" key={item}>
            <span>{String(index + 1).padStart(2, "0")}</span>
            <strong>{item}</strong>
          </div>
        ))}
      </div>
      <p className="launch-console__wedge">
        <span>DEMONSTRATED WEDGE</span>
        Approval integrity for autonomous execution.
      </p>
      <p className="responsibility-line">
        GPT-5.6 proposes · Codex materializes · Human reviews · Deterministic
        code decides
      </p>
    </section>
  );
}

export function CompileStage({ data }: Readonly<{ data: JudgeReplayData }>) {
  return (
    <section className="stage-layout stage-layout--compile">
      <header className="stage-intro">
        <div>
          <StatusBadge tone="candidate">GPT-5.6 CANDIDATE PLAN</StatusBadge>
          <h3>Seven obligations make the guarantee operational.</h3>
        </div>
        <p>
          GPT-5.6 proposed how the guarantee could be made observable. It did
          not select a final proof surface and did not issue a verdict.
        </p>
      </header>

      <div className="obligation-grid">
        {OBLIGATIONS.map((obligation, index) => (
          <article className="obligation-item" key={obligation.id}>
            <span>{obligation.id}</span>
            <strong>{obligation.label}</strong>
            <small>
              {index < 3
                ? "Context binding"
                : index === 3
                  ? "Validated slice"
                  : "Candidate scope"}
            </small>
          </article>
        ))}
      </div>

      <aside className="authority-boundary">
        <span>AUTHORITY BOUNDARY</span>
        <p>
          The reviewed model artifact proposes evidence candidates. Coverage,
          selection, patch approval and verdicts remain deterministic or human
          decisions.
        </p>
        <code>{data.compiler.returnedModel} · recorded-reviewed</code>
      </aside>
    </section>
  );
}
