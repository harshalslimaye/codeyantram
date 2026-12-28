# Architecture

CodeYantram uses an npm workspaces monorepo with three packages, a shared root lockfile, and common
TypeScript 7, Oxlint, and Prettier configuration. The CLI and server will act as interfaces to a
reusable agent engine.
All application modules described here are planned and currently contain no implementation.

## Package boundaries

| Workspace          | Package               | Dependencies                                           |
| ------------------ | --------------------- | ------------------------------------------------------ |
| `packages/cli/`    | `@codeyantram/cli`    | Core, Commander, Ink, React, terminal UI helpers       |
| `packages/core/`   | `@codeyantram/core`   | LangChain, LangGraph, OpenAI, Zod, workspace utilities |
| `packages/server/` | `@codeyantram/server` | Core                                                   |

Both `@codeyantram/cli` and `@codeyantram/server` depend on `@codeyantram/core`. The core package
provides framework-independent interfaces for agent execution, streaming events, tool approvals,
and session management. The CLI can use the core directly in a local process. A future server
adapter will expose these operations through a transport interface.

## Directory structure

| Path                                  | Planned responsibility                                        |
| ------------------------------------- | ------------------------------------------------------------- |
| `packages/cli/src/index.ts`           | Future CLI entry point                                        |
| `packages/cli/src/commands/`          | Commander commands, argument parsing, and application startup |
| `packages/cli/src/tui/components/`    | Ink and React terminal components                             |
| `packages/cli/src/tui/hooks/`         | UI state and interaction hooks                                |
| `packages/cli/src/tui/context/`       | Shared UI state and providers                                 |
| `packages/cli/src/tui/theme/`         | Terminal presentation and styling                             |
| `packages/core/src/agent/graph/`      | LangGraph agent state, nodes, and transitions                 |
| `packages/core/src/agent/middleware/` | Agent lifecycle, interception, and policy coordination        |
| `packages/core/src/agent/prompts/`    | Agent instructions and prompt assembly                        |
| `packages/core/src/providers/`        | Model provider adapters and streaming interfaces              |
| `packages/core/src/tools/filesystem/` | Workspace file access and edits                               |
| `packages/core/src/tools/search/`     | File discovery and content search                             |
| `packages/core/src/tools/shell/`      | Shell process execution                                       |
| `packages/core/src/tools/git/`        | Repository state and diff operations                          |
| `packages/core/src/permissions/`      | Tool action policies and approval decisions                   |
| `packages/core/src/context/`          | Workspace and conversation context selection                  |
| `packages/core/src/sessions/`         | Session lifecycle and persistence                             |
| `packages/core/src/config/`           | Configuration loading and validation                          |
| `packages/core/src/utils/`            | Shared, framework-independent utilities                       |
| `packages/server/src/`                | Future server transport and API adapters                      |
| `tests/unit/`                         | Isolated module tests                                         |
| `tests/integration/`                  | Tests across module boundaries                                |
| `tests/fixtures/`                     | Shared test data and workspaces                               |
| `tests/e2e/`                          | Full CLI workflow tests                                       |
| `scripts/`                            | Development and build scripts                                 |
| `docs/`                               | Project and design documentation                              |
| `.github/workflows/`                  | Future continuous integration workflows                       |

## CLI entry point and distribution

The planned CLI entry point is `packages/cli/src/index.ts`. TypeScript 7 will check types, and esbuild
will bundle the source into
`packages/cli/dist/index.js`, which the CLI package manifest will register as the `codeyantram`
command once the entry point is implemented.

## Dependency boundaries

- The CLI composes the configuration, terminal UI, and core agent engine.
- The TUI consumes agent events and presents user input and approval requests.
- The server will adapt requests and streamed events to core operations. Its transport and server
  framework will be chosen during implementation.
- The agent engine coordinates providers, tools, permissions, context, and sessions through
  framework-independent interfaces, independently of the CLI and server packages.
- Provider adapters encapsulate model-specific APIs.
- Tools expose validated inputs and results. The permissions module authorizes protected actions
  before execution.
- Sessions encapsulate persistence, with SQLite planned for a later phase.
- Configuration and shared utilities remain independent of the UI and agent orchestration.

## Planned local agent execution flow

1. The CLI loads configuration and starts the terminal UI and an agent session.
2. User input passes from the UI to the agent engine with the relevant session context.
3. The context module selects conversation and workspace information for the model request.
4. The agent graph calls a model provider and streams response events to the UI.
5. If the model requests tools, the engine validates their inputs and evaluates permissions.
6. The UI prompts for human approval when required. Authorized tools execute and return results.
7. The agent graph incorporates tool results and continues until it reaches a final response.
8. The UI displays the final response and the session records the conversation and tool results.

The server will reuse the same core execution flow, forwarding streamed events and approval requests
to its connected client.
