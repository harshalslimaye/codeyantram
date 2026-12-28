# CodeYantram project guidelines

CodeYantram is an open-source CLI-based AI coding agent. The project demonstrates terminal
application development, agent orchestration, streaming, tool calling, permissions, session
persistence, and context management.

## Language and architecture

- Use TypeScript 7 ES modules on Node.js 24 LTS or later. Use `.ts` and `.tsx` for application code
  and tests.
- Follow the shared strict `tsconfig.json`. Use TypeScript for type checking and esbuild for
  JavaScript output.
- Maintain an npm workspaces monorepo with `@codeyantram/cli`, `@codeyantram/core`, and
  `@codeyantram/server`.
- The CLI and server depend on core through its public package interfaces. Core is independent of
  the CLI, server, Ink, and React.
- Keep provider-specific details, tool implementation, permission policy, and persistence in
  their respective modules.

## Directory responsibilities

- `packages/cli/src/index.ts` will be the CLI entry point. Its esbuild output will be
  `packages/cli/dist/index.js`, registered as the npm executable when implemented.
- `packages/cli/src/commands/` owns command parsing and startup. `packages/cli/src/tui/` owns Ink
  components, hooks, UI context, and theme.
- `packages/core/src/` owns the agent graph, middleware, prompts, model providers, tools, permission
  policies, context selection, session persistence, configuration, and shared utilities.
- `packages/server/src/` owns the planned server transport and API adapters. It delegates agent
  execution, permissions, and sessions to core.
- `tests/` contains unit, integration, end-to-end tests, and fixtures. `scripts/`, `docs/`, and
  `.github/workflows/` contain development automation, documentation, and future CI respectively.

## Dependencies

- Use npm workspaces and keep the root `package-lock.json` synchronized with all package manifests.
- Declare runtime dependencies in the workspace that uses them. Keep shared development tooling
  at the repository root and workspace-specific tooling with its respective package.
- Declare internal workspace dependencies by package name and a compatible version range.
- Verify Node engine and peer dependency compatibility when changing dependencies.
- Resolve dependency conflicts without `--force` or `--legacy-peer-deps`.
- Add database drivers and additional model providers when their implementation phases require them.

## Coding conventions

- Use single quotes for TypeScript strings and double quotes for JSX attributes. Quote object
  properties only when required.
- Use semicolons, two-space indentation, trailing commas, and a 100-character print width. Use LF
  line endings and UTF-8 encoding.
- Always parenthesize arrow function parameters and use spaces inside object braces. Place the
  closing bracket of multiline JSX opening tags on its own line. Preserve intentional multiline
  object layouts and Markdown prose wrapping.
- Prefer clear typed module interfaces and validated inputs. Use type-only imports for types and
  Zod for runtime schema validation. Keep sensitive tool operations behind permission checks.
- Use Oxlint for linting, including type-aware checks and React rules, and Prettier for formatting.
  Follow the shared `.oxlintrc.json` and `.prettierrc` configurations.
- Use the root npm scripts `lint`, `lint:fix`, `format`, `format:check`, and `typecheck` for
  repository-wide development checks.

## Linting conventions

The Oxlint rules are inspired by the [Airbnb JavaScript style guide](https://github.com/airbnb/javascript)
and adapted to TypeScript, Node.js, Ink, and the npm workspaces architecture.

- Prefer `const`, strict equality, braced control flow, shorthand properties, and clear return paths.
- Keep imports at the top of modules. Group Node built-ins, external and workspace packages, and
  relative imports. Use the `node:` prefix for built-in modules and prefer named exports for shared APIs.
- Avoid explicit `any`, unsafe type operations, unhandled promises, and incomplete discriminated
  union switches. Validate external data before passing it to typed application interfaces.
- Use function components, stable keys, and consistent React Hooks dependencies in the terminal UI.
- Core must remain independent of CLI, server, React, and Ink. Core errors should propagate to its
  callers so that the application can decide how to present them or exit.
- Sequential awaits, intentional console output, and counter increments are permitted for terminal
  applications and agent workflows. TypeScript JSX uses the automatic React runtime.
- Incorrect code and unsafe application behavior are lint errors. Readability suggestions and
  unsafe mock typing in tests are warnings. Focused tests are lint errors.

## Git and commit rules

- Never commit directly to `main`. Create or switch to a separate working branch before committing.
- Use the commit message format `type(package/area): title`, followed by a blank line and a
  descriptive body.
- Use an appropriate type, such as `feat`, `fix`, `docs`, `ref`, `test`, `chore`, `build`, `ci`,
  `perf`, or `style`.
- Use `cli`, `core`, or `server` as the package and the affected module or subsystem as the area.
  Use `repo` as the package for shared changes, such as `repo/docs` or `repo/config`.
- Keep the title concise and use the imperative mood.
- Describe what changed and why in the body. Include significant behavior changes or verification
  details when relevant. Use paragraphs or bullet points for clarity.

Example

```text
feat(cli/tui): add interactive chat interface

Introduce the terminal chat layout and message input.
Keep conversation state available across terminal renders.

Add UI tests for message submission and input handling.
```

## Testing expectations

- Use Vitest for unit and integration tests and ink-testing-library for terminal UI tests.
- Keep tests in `tests/unit/`, `tests/integration/`, or `tests/e2e/` as appropriate.
- Use deterministic fixtures in `tests/fixtures/` and mock external model calls where appropriate.
- Add tests for tool validation, permission decisions, graph behavior, and UI interactions as those
  features are implemented.

The current initialization phase contains no application, server, or test implementation. See
[the roadmap](docs/roadmap.md) for subsequent phases.
