export function GET() {
  return Response.json({
    schemaVersion: "1.1",
    status: "ok",
    checkpoint: "P3B_JUDGE_REPLAY",
    mode: "recorded-no-key",
  });
}
