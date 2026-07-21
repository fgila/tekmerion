# Dependency Inventory

This inventory covers the exact direct dependencies introduced through the P3A offline compiler boundary. Versions are pinned in workspace manifests and resolved with integrity hashes in `package-lock.json`.

## Runtime dependencies

| Package                         |   Version | License    | Purpose and necessity                                                                                                                                                                                                                          | Considered alternative                                                                                                                                                                   |
| ------------------------------- | --------: | ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `next`                          | `16.2.10` | MIT        | Architecture-pinned minimal health shell and production build. No product UI is implemented at P1A.                                                                                                                                            | A custom HTTP server would conflict with the frozen Next.js architecture.                                                                                                                |
| `react`                         |  `19.2.7` | MIT        | Required Next.js peer and health-shell renderer.                                                                                                                                                                                               | No separate renderer avoids this Next.js peer.                                                                                                                                           |
| `react-dom`                     |  `19.2.7` | MIT        | Required Next.js browser/server rendering peer.                                                                                                                                                                                                | No separate renderer avoids this Next.js peer.                                                                                                                                           |
| `zod`                           |   `4.4.3` | MIT        | Strict versioned validation for manifests, telemetry, normalized traces, and assessment contracts.                                                                                                                                             | Hand-written guards would duplicate validation logic and be harder to audit.                                                                                                             |
| `openai`                        |  `6.48.0` | Apache-2.0 | Official OpenAI Responses API client and Zod structured-output helper, isolated to `packages/compiler`. It is needed only for the explicitly invoked future live compiler command; offline validation and replay use fake/recorded transports. | A bespoke HTTP client would duplicate request, error, and structured-output handling and conflict with the requirement to use the official SDK. No agent or orchestration SDK is needed. |
| `json-canonicalize`             |   `2.0.0` | MIT        | RFC 8785-compatible canonical serialization behind a stricter TEKMERION wrapper.                                                                                                                                                               | A bespoke JCS implementation would add avoidable correctness risk.                                                                                                                       |
| `@opentelemetry/api`            |   `1.9.1` | Apache-2.0 | Standard tracing API used to create the local baseline span topology.                                                                                                                                                                          | Ad-hoc records would not exercise the architecture-required OpenTelemetry boundary.                                                                                                      |
| `@opentelemetry/core`           |   `2.9.0` | Apache-2.0 | Type-safe local exporter result contract; no network exporter is installed.                                                                                                                                                                    | Untyped numeric result codes would weaken the exporter boundary.                                                                                                                         |
| `@opentelemetry/sdk-trace-base` |   `2.9.0` | Apache-2.0 | In-process tracer provider and simple span processor feeding the local JSONL exporter.                                                                                                                                                         | A Collector/OTLP stack is explicitly excluded and unnecessary.                                                                                                                           |

## Development dependencies

| Package             |   Version | License    | Purpose and necessity                                                                                                                               |
| ------------------- | --------: | ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `typescript`        |   `6.0.3` | Apache-2.0 | Strict compilation. This is the newest release accepted by the pinned `typescript-eslint` peer range; TypeScript 7 was rejected rather than forced. |
| `tsx`               |  `4.23.1` | MIT        | Executes TypeScript reset/verification CLIs without a separate emit tree.                                                                           |
| `vitest`            |  `4.1.10` | MIT        | Deterministic unit, integration, privacy, isolation, and replay suites. Playwright is intentionally absent.                                         |
| `eslint`            |  `10.7.0` | MIT        | Zero-warning static analysis.                                                                                                                       |
| `@eslint/js`        |  `10.0.1` | MIT        | ESLint recommended JavaScript rules.                                                                                                                |
| `typescript-eslint` |  `8.64.0` | MIT        | TypeScript parsing and recommended lint rules.                                                                                                      |
| `prettier`          |   `3.9.5` | MIT        | Deterministic source formatting. The separately reviewed P0 scanner is excluded from formatter mutation.                                            |
| `@types/node`       | `24.13.3` | MIT        | Node 24 compile-time API surface aligned with the pinned Node 24 runtime.                                                                           |
| `@types/react`      | `19.2.17` | MIT        | React TypeScript declarations required by the health shell.                                                                                         |
| `@types/react-dom`  |  `19.2.3` | MIT        | React DOM TypeScript declarations required by the health shell.                                                                                     |

## Install and runtime effect

`openai@6.48.0` is the only new direct P3A runtime dependency. The lockfile adds the compiler workspace link and the exact SDK tarball/integrity record; it adds no newly required transitive runtime package because the compatible existing `zod@4.4.3` satisfies the SDK's optional peer. P3A adds no dotenv, AST, orchestration, agent, tool, or transport framework.

The deterministic runtime and offline compiler use only in-memory state and local files under `.tekmerion/`; they require no daemon, global package, cloud account, database, queue, Docker service, Jaeger, OpenTelemetry Collector, or outbound telemetry after installation. Only the separate human-invoked `compiler:live` command may call the OpenAI Responses API. Next.js telemetry remains disabled in development, build, and start commands.

The clean install can report `@emnapi/runtime` as an extraneous optional native/WASM artifact while `npm ls --depth=0` exits zero. It is not a declared TEKMERION dependency and is reproduced by `npm ci` from the Next/native optional tree.

## Transitive license review

Direct dependencies are MIT or Apache-2.0. The installed transitive tree also contains separately licensed metadata/assets, including LGPL-3.0-or-later libvips binary packages used by optional `sharp`, MPL-2.0 `lightningcss`, and CC-BY-4.0 `caniuse-lite`. P1A does not redistribute a release bundle. Human license review remains required before submission or redistribution.

## Production audit status

On 2026-07-19, `npm audit --omit=dev` reported zero high/critical vulnerabilities and two moderate findings for Next.js's exact PostCSS `8.4.31` dependency (`GHSA-qx2v-qp2m-jg93`). npm's proposed automated fix force-downgrades Next to a breaking version and was not used. A tested root override to PostCSS `8.5.20` left npm's tree invalid because Next declares the exact vulnerable version, so the override was removed.

The moderate exception is disclosed for human P1A review. It does not violate the NFR gate that blocks unresolved high/critical findings, but it must be rechecked before release and removed when a compatible architecture-approved Next.js patch is available.

## Explicit exclusions

The repository still does not install Playwright, dotenv, an AST package, an orchestration or agent SDK, PostgreSQL clients, Redis clients, Docker tooling, OTLP exporters, a Collector, Jaeger, authentication providers, analytics SDKs, UI component systems, or new selector/experiment infrastructure. None is necessary for P3A.
