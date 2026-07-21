import { loadJudgeReplayData } from "../lib/judge-data.ts";
import { GuidedJudgeDemo } from "./guided-demo.tsx";

export default function JudgeReplayPage() {
  return <GuidedJudgeDemo data={loadJudgeReplayData()} />;
}
