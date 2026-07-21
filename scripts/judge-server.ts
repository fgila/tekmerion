import { spawn } from "node:child_process";
import process from "node:process";

function portArgument(): string {
  const index = process.argv.indexOf("--port");
  const value = index < 0 ? "3000" : process.argv[index + 1];
  if (value === undefined || !/^\d{2,5}$/u.test(value)) {
    throw new Error("JUDGE_PORT_INVALID");
  }
  const numeric = Number(value);
  if (numeric < 1024 || numeric > 65_535) throw new Error("JUDGE_PORT_INVALID");
  return value;
}

const port = portArgument();
const environment = { ...process.env };
delete environment.OPENAI_API_KEY;
process.stdout.write(
  [
    "TEKMERION JUDGE REPLAY",
    "Mode: recorded-reviewed · no API key · zero outbound network",
    "URL: http://127.0.0.1:" + port + "/",
  ].join("\n") + "\n",
);

const child = spawn(
  "npm",
  ["run", "start", "--workspace", "@tekmerion/web", "--", "--port", port],
  {
    cwd: process.cwd(),
    env: environment,
    stdio: "inherit",
    shell: false,
  },
);

for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.once(signal, () => child.kill(signal));
}
child.once("error", (error) => {
  process.stderr.write("JUDGE_SERVER_START_FAILED:" + error.name + "\n");
  process.exitCode = 40;
});
child.once("exit", (code, signal) => {
  if (signal !== null) {
    process.exitCode = signal === "SIGINT" ? 130 : 40;
    return;
  }
  process.exitCode = code ?? 40;
});
