import { loadJudgeReplayData } from "../lib/judge-data.ts";
import { CompilerWorkbench } from "./compiler-workbench.tsx";

export default function JudgeReplayPage() {
  const data = loadJudgeReplayData();

  return <CompilerWorkbench data={data} />;
}
