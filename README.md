# CodeYantram

CodeYantram is an open-source terminal-based AI coding agent built with TypeScript.

## Project status

Pre-implementation (Phase 0 complete). The project structure, dependencies, and development
configuration are ready. The CLI, agent engine, and server interface are planned.

## Monorepo

CodeYantram uses npm workspaces with three packages and one root lockfile.

| Package               | Responsibility                                  |
| --------------------- | ----------------------------------------------- |
| `@codeyantram/cli`    | Command-line interface and Ink terminal UI      |
| `@codeyantram/core`   | Agent engine, model providers, tools, and state |
| `@codeyantram/server` | Future server interface for the agent engine    |

The CLI and server depend on the core package, which provides a UI-independent agent engine.

## Planned features

- Interactive terminal chat with streaming model responses.
- Agent orchestration and tool calling.
- Workspace search, file editing, and diff previews.
- Human-in-the-loop approvals for sensitive operations.
- Session persistence and context management.
- Support for multiple model providers, starting with OpenAI.

## Technology stack

| Area                  | Technology                                         |
| --------------------- | -------------------------------------------------- |
| Runtime               | Node.js 24 LTS, ES modules                         |
| Language              | TypeScript 7                                       |
| CLI and terminal UI   | Commander.js, Ink, React                           |
| Agents and models     | LangChain.js, LangGraph.js, OpenAI, Zod            |
| Workspace utilities   | Execa, fast-glob, diff                             |
| Persistence (planned) | SQLite                                             |
| Build and testing     | TypeScript 7, esbuild, Vitest, ink-testing-library |
| Code quality          | Airbnb-inspired Oxlint (type-aware), Prettier      |

## Prerequisites

- Node.js 24 LTS and npm.
- Git.
- An interactive terminal with ANSI styling support and ANSI styling enabled.

If you use nvm, select the project version with `nvm use`.

## Install dependencies

Run `npm ci` from the project root to install the locked dependencies and link the workspace packages.

See the [architecture](docs/architecture.md) and [roadmap](docs/roadmap.md) for the planned design.

## Development commands

Run these commands from the monorepo root.

| Command                | Purpose                                 |
| ---------------------- | --------------------------------------- |
| `npm run lint`         | Lint code across workspaces             |
| `npm run lint:fix`     | Apply available automatic lint fixes    |
| `npm run format`       | Format project files with Prettier      |
| `npm run format:check` | Check formatting without writing files  |
| `npm run typecheck`    | Check TypeScript types without emitting |

Type checking becomes available when the first TypeScript source file is added.

## License

[MIT](LICENSE).
