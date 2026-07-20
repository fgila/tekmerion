import { context, trace, type Span, type Tracer } from "@opentelemetry/api";
import {
  BasicTracerProvider,
  SimpleSpanProcessor,
  type IdGenerator,
} from "@opentelemetry/sdk-trace-base";
import {
  baselineSpanNames,
  createSeededIdSource,
  type TelemetryProfile,
} from "@tekmerion/domain";

import { LocalJsonlSpanExporter } from "./exporter.ts";

function createIdGenerator(seed: number): IdGenerator {
  const source = createSeededIdSource(seed);
  return {
    generateTraceId: () => source.nextHex(16),
    generateSpanId: () => source.nextHex(8),
  };
}

class OpenTelemetryWorkflowObserver {
  readonly profile: TelemetryProfile;
  readonly #provider: BasicTracerProvider;
  readonly #tracer: Tracer;
  readonly #exporter: LocalJsonlSpanExporter;
  #rootSpan: Span | undefined;
  #executorSpan: Span | undefined;

  constructor(
    workspaceRoot: string,
    relativePath: string,
    seed: number,
    profile: TelemetryProfile,
  ) {
    this.profile = profile;
    this.#exporter = new LocalJsonlSpanExporter(
      workspaceRoot,
      relativePath,
      profile,
    );
    this.#provider = new BasicTracerProvider({
      idGenerator: createIdGenerator(seed),
      spanProcessors: [new SimpleSpanProcessor(this.#exporter)],
    });
    this.#tracer = this.#provider.getTracer("tekmerion.workflow", "0.1.0");
  }

  beginRun(virtualTimestamp: number): void {
    if (this.#rootSpan !== undefined) {
      throw new Error("TELEMETRY_RUN_ALREADY_STARTED");
    }
    this.#rootSpan = this.#tracer.startSpan("tekmerion.workflow", {
      startTime: virtualTimestamp,
    });
  }

  recordStage(input: {
    readonly stage: "planner" | "approval" | "executor" | "tool" | "result";
    readonly virtualTimestamp: number;
    readonly attributes: Readonly<Record<string, string | number | boolean>>;
  }): void {
    if (this.#rootSpan === undefined) {
      throw new Error("TELEMETRY_RUN_NOT_STARTED");
    }
    const parentSpan =
      input.stage === "tool" ? this.#executorSpan : this.#rootSpan;
    if (parentSpan === undefined) {
      throw new Error("TELEMETRY_EXECUTOR_PARENT_MISSING");
    }
    const parentContext = trace.setSpan(context.active(), parentSpan);
    const span = this.#tracer.startSpan(
      baselineSpanNames[input.stage],
      {
        startTime: input.virtualTimestamp,
        attributes: input.attributes,
      },
      parentContext,
    );

    if (input.stage === "executor") {
      if (this.#executorSpan !== undefined) {
        throw new Error("TELEMETRY_EXECUTOR_ALREADY_STARTED");
      }
      this.#executorSpan = span;
      return;
    }

    span.end(input.virtualTimestamp + 1);
    if (input.stage === "tool") {
      this.#executorSpan?.end(input.virtualTimestamp + 2);
      this.#executorSpan = undefined;
    }
  }

  async #forceFlush(): Promise<void> {
    try {
      await this.#provider.forceFlush();
    } catch {
      this.#exporter.assertHealthy();
      throw new Error("TELEMETRY_FORCE_FLUSH_FAILED");
    }
    this.#exporter.assertHealthy();
  }

  async endRun(virtualTimestamp: number): Promise<void> {
    if (this.#rootSpan === undefined) {
      throw new Error("TELEMETRY_RUN_NOT_STARTED");
    }
    if (this.#executorSpan !== undefined) {
      this.#executorSpan.end(virtualTimestamp - 1);
      this.#executorSpan = undefined;
      this.#rootSpan.end(virtualTimestamp);
      await this.#forceFlush();
      await this.#provider.shutdown();
      throw new Error("TELEMETRY_EXECUTOR_NOT_CLOSED_BY_TOOL");
    }
    this.#rootSpan.end(virtualTimestamp);
    await this.#forceFlush();
    await this.#provider.shutdown();
  }
}

export function createBaselineObserver(input: {
  readonly workspaceRoot: string;
  readonly relativePath: string;
  readonly seed: number;
}): OpenTelemetryWorkflowObserver {
  return new OpenTelemetryWorkflowObserver(
    input.workspaceRoot,
    input.relativePath,
    input.seed,
    "baseline",
  );
}

export function createSelectedObserver(input: {
  readonly workspaceRoot: string;
  readonly relativePath: string;
  readonly seed: number;
}): OpenTelemetryWorkflowObserver {
  return new OpenTelemetryWorkflowObserver(
    input.workspaceRoot,
    input.relativePath,
    input.seed,
    "selected",
  );
}
