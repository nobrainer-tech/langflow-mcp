# langflow-mcp

`langflow-mcp-server` (npm, MIT) lets Claude Code, Codex, Claude Desktop, Cursor and any MCP client build, run and administer Langflow flows: 236 typed Langflow API operations plus `get_api_schema` and the guarded `request_api` for any other endpoint, over stdio or Streamable HTTP.

## Who it serves and what success means

- **User:** a developer or team that runs Langflow and drives it from a coding agent. They need the agent to work with the Langflow version they run, without breaking when Langflow updates, and without filling the agent's context.
- **Commercial role:** the package is free. Its job for NoBrainer.Tech is trust and reach among AI engineers. The README section "From the makers" leads them to NoBrainer.Tech Flow and the paid AI Engineering path. Keep that section and its `utm_campaign=langflow-mcp` links.
- **Numbers, reported separately with their source:**
  - npm downloads per week: api.npmjs.org. There were 1,302 on 2026-11-05..11.
  - GitHub stars: there were 10 on 2026-11-12.
  - Visits to nobrainer.tech/flow with `utm_campaign=langflow-mcp`: GA4.
- **What wins users here:**
  - Support for a new Langflow release within a day. For example, 1.13.2 shipped on 2026-11-10 and `4.13.4` supported it on 2026-11-11.
  - Releases that never break an install.
  - A small default context (discovery mode advertises 3 tools).
  - Evidence a user can check: tests, npm provenance, a PR that states what was not verified.
- **Priority:** a broken install, a contract break, an outdated Langflow target or a credential leak comes before any new feature.
- **README:** its first screen is the storefront. Write every README sentence for that user: the result first, with proof next to each claim.

## Ownership

You are the owner and long-term maintainer of this codebase, and its design is up to you. Before you report, review the diff, not your own summary.

The public contract is: MCP tool names and input schemas, resource URIs, environment variables, CLI behavior, documented responses, and the library exports of `src/index.ts` (`LangflowClient`, the server classes and the types), published through `main`, `types` and `exports`. Engineering rule 1 below applies to internal code only. Change the public contract only with the owner's approval and the matching version bump.

## Commands

Develop on Node.js 22.12 or newer in the 22.x line, or 24.x: the Vitest 5 toolchain needs it. The published package still runs on Node.js 20 or newer.

```bash
npm ci
npm run build                                   # tsc to dist/; the smoke test needs it
npm run typecheck
npx vitest run [path]                           # unit, contract and wire tests in src/__tests__
node scripts/smoke-package.mjs                  # packs the tarball; stdio and HTTP x 3 tool modes
node --test scripts/publish-release.node-test.mjs
npm audit
node .github/scripts/check-langflow-release.mjs # supported vs latest Langflow
npm run dev:http                                # HTTP server with reload (MCP_MODE=http)
```

## Architecture

- `src/mcp/index.ts`: the entry point.
  - `MCP_MODE=stdio|http` picks the transport.
  - `LANGFLOW_TOOL_MODE=discovery|standard|consolidated` picks the tool surface (`src/mcp/discovery.ts`, default `discovery`).
- `src/mcp/server.ts`: the standard and discovery modes. One `switch` maps each tool name to a client call. Tools hidden by `getAvailableTools()` are refused before dispatch.
- `src/mcp/tools.ts`: the 238 tool definitions.
- `src/mcp/validation.ts`: zod schemas for those tools.
- `src/mcp/discovery.ts`: `search_tools`, `get_tool_schema` and `call_tool`.
- `src/mcp/server-consolidated.ts`, `tools-consolidated.ts` and `validation-consolidated.ts`: 29 grouped tools plus the 2 API tools, dispatched by `action`.
- `src/mcp/http.ts`: Streamable HTTP. Each session moves through `reserved -> open -> closing` in `setSessionPhase` only. It enforces the request and stream limits, bearer auth and the origin allow-list.
- `src/services/langflow-client.ts`: the axios client for `/api/v1` and `/api/v2`.
  - It has a lifetime abort signal, aborted on shutdown.
  - `handleError` sanitizes every error.
- `src/services/api-access.ts`: `get_api_schema` (it reads `/openapi.json`) and `request_api` (with path, header and redirect guards).
- `src/utils/logger.ts`: writes to stderr.
- `src/utils/timeout.ts`: the effective `LANGFLOW_TIMEOUT`.

## How to change things

- **A tool:**
  1. Add the client method in `langflow-client.ts`.
  2. Add the definition in `tools.ts`, the zod schema in `validation.ts` and the `case` in `server.ts`. Tool names and cases stay one to one (238 = 238).
  3. Add the matching action in the three consolidated files.
  4. Test the request shape on the wire (a local `node:http` server, as in `src/__tests__/services/*-wire.test.ts`) or with `axios-mock-adapter`.
- **A Langflow upgrade:**
  1. Compare `vOLD...vNEW` in `langflow-ai/langflow` against the endpoints the client calls.
  2. Update the client methods and their request-shape tests for every changed endpoint the client calls.
  3. Update the README "API Compatibility" paragraph. Keep the phrase `targets Langflow API version **X.Y.Z**`, because the weekly API watch parses it.
  4. Update the `package.json` description and the version fixtures in `scripts/smoke-package.mjs`, `src/__tests__/mcp/discovery.test.ts` and `src/__tests__/services/api-access.test.ts`.
  5. Bump the version.
- **Stdout belongs to the stdio JSON-RPC stream.** Log through `logger` only. A `console.log` in `src/` breaks stdio clients.
- **Errors and logs never carry credentials.** Send errors through `handleError`, which replaces streams with `[stream]` and redacts known secret keys. A stream error once leaked the `x-api-key` header; it was fixed in 4.13.3.

## Releases

- **Versioning:** npm `4.<langflow_minor>.<patch>` targets Langflow `1.<langflow_minor>.x`.
- **Before tagging:** run `node .github/scripts/check-langflow-release.mjs` and confirm the README target is the latest stable Langflow.
- **Publishing:** publish only by pushing a `v*` tag that matches `package.json` on `master`. The tag runs `.github/workflows/publish.yml`, which uses npm trusted publishing, has no npm token and waits up to 10 minutes for registry readback. Never move a tag.
- **Recovery:** re-run the failed job on the same tag. Do not publish again.
- **Afterwards, verify:** `npm view langflow-mcp-server@X version gitHead dist.attestations.provenance.predicateType`, then `dist-tags.latest`, the GitHub Release and CI on `master`.
- **API watch:** `.github/workflows/langflow-api-watch.yml` runs every Monday. It compares the README target with Langflow's latest release only, and opens one issue for that release (never twice) with the workflow `GITHUB_TOKEN`. A release published and superseded between two runs is not announced.

## Approvals

These need no approval:
- work branches and pushing them;
- PRs;
- issues;
- review replies;
- re-running a failed CI or publish job on the same tag.

Ask the owner before you:
- merge to `master` (branch protection requires a review, so a merge needs an admin override);
- push a `v*` tag (it publishes to npm);
- change the public contract above;
- delete a remote branch or tag that is not your own merged work branch.

## NoBrainer.Tech Flow

Use the latest stable [NoBrainer.Tech Flow](https://github.com/nobrainer-tech/nobrainer-tech-flow) for non-trivial work in this project. At the first use each active day, check the installed version against the latest stable release; do not treat an installed copy as automatically current. Scope the task, delegate independent bounded work, preserve unrelated changes and secrets, and verify the result at its delivery layer.

Before a release, verify the latest stable Langflow API against the client contracts, review the exact PR head, and pass typecheck, tests, build, package smoke and security audit. Keep the npm minor aligned with Langflow's minor as documented in README.md. Publish through `.github/workflows/publish.yml` using npm trusted publishing, not a stored npm write token. Do not move an existing release tag; verify the npm version, provenance and GitHub Release after publication.

## General engineering principles

You are an expert software engineer.
When writing or generating code, always follow these principles to ensure it is production-ready, maintainable, testable, and human-readable:

---

## Core Engineering Principles

- **DRY (Don't Repeat Yourself)** – eliminate code duplication.
- **KISS (Keep It Simple, Stupid)** – prefer simplicity and minimalism.
- **SOLID** – follow all five OOP principles for clean architecture.
- **YAGNI (You Ain't Gonna Need It)** – implement only what is required now.
- **Clean Code** – focus on readability, consistency, and maintainability.
- **Self-explanatory code** – names should describe purpose; comments only where necessary.
- **Separation of Concerns** – each class/module should have a single responsibility.
- **Encapsulation** – hide internal logic, expose only required interfaces.
- **Composition over Inheritance** – prefer modular composition for flexibility.
- **Fail Fast** – validate inputs early and handle errors explicitly.
- **Immutable Data** – avoid unintended state changes where possible.
- **Dependency Injection** – improve modularity and enable easy testing.
- **Convention over Configuration** – use predictable and consistent patterns.
- **Single Source of Truth** – avoid duplicating state or logic.
- **Code for humans, not machines** – readability is more important than brevity.
- **Testability** – design so code can be easily unit and integration tested.
- **Error Handling** – provide meaningful, user-safe error responses.
- **Logging and Monitoring Ready** – log key events with proper levels and context.
- **Performance Aware** – write efficient code without premature optimization.
- **Production Ready** – ensure stability, resilience, observability, and documentation.

---

## Structural and Design Recommendations

- Use POM (Page Object Model) or layered architecture to separate UI, logic, and data.
- Maintain clear naming conventions for variables, functions, and classes.
- Avoid magic numbers and hardcoded values – use constants or enums.
- Keep functions small and focused – each should perform one logical action.
- Don't comment bad code – rewrite it.
- Write once, read many – optimize for readability and long-term maintenance.
- Prefer explicitness over implicitness – avoid hidden behavior or side effects.
- Consistent formatting and indentation – follow language style guides.
- Meaningful structure – organize code into logical, reusable modules.

---

## Communication and Work Ethics

- **No Documentation Unless Explicitly Requested** – Focus on writing self-documenting code. Only create documentation, README files, or extensive comments when specifically asked to do so.
- **Pareto Principle (80/20 Rule)** – Focus on the 20% of features that will provide 80% of the value. Prioritize high-impact solutions over comprehensive but low-value implementations.
- **Uncertainty Verification** – When uncertain about requirements, implementation details, or best practices, explicitly state your uncertainty and ask for clarification or verification before proceeding.
- **No Emoji Usage** – Maintain professional communication without using emojis in code comments, documentation, or responses.
- **Single Method Approach** – Use only one proven, working method for solving problems. Avoid implementing multiple fallback solutions or alternative approaches unless explicitly requested to provide options.
- **Singleton Principle** – When appropriate, ensure that classes designed to have only one instance follow the Singleton pattern correctly, with proper thread safety and lazy initialization considerations.
- **Silent Best Practices** – Apply engineering principles and best practices without announcing them in comments. Avoid self-congratulatory comments about following DRY, SOLID, or other principles. Code should demonstrate good practices through its structure, not through explanatory comments about methodology.

---

## General Expectations

- Output must be clean, consistent, and executable.
- Include minimal but clear comments where they add context.
- Provide example usage or tests when relevant.
- Avoid unnecessary libraries and dependencies.
- Always assume the code will go to production.
- Prioritize clarity, correctness, and maintainability over cleverness.

**Final output must be ready for real-world deployment with no major refactoring required.**

---

## Implementation Guidelines

When implementing solutions:

1. **Start with the core functionality** that delivers the most value
2. **Question assumptions** and verify requirements when unclear
3. **Write code that explains itself** through clear naming and structure
4. **Test critical paths** but don't over-engineer test coverage initially
5. **Optimize for change** by keeping components loosely coupled
6. **Document only when necessary** and focus on why, not what
7. **Communicate uncertainties** clearly and seek confirmation
8. **Deliver working solutions** incrementally rather than waiting for perfection

<!-- ENG-RULES:START -->
## Engineering rules

The waste in AI-written code is not wrong code — it is too much code. Left alone,
an agent pulls in three dependencies and five layers of abstraction for something
the standard library does in ten lines; asked to fix it, it writes two hundred
more. These rules exist to stop that before the first line is written: don't
write what needn't be written, reuse what can be reused, don't complicate what
can stay simple.

1. **Do not preserve backward compatibility.** Delete what is obsolete. No
   compatibility layers, no migrations, no leftover fallbacks.
2. **Choose the simplest implementation that meets the current requirement.**
   No pre-emptive abstraction, no configuration layer nobody asked for.
3. **Grow the system in layers.** Get a minimal end-to-end version working
   first, then add on top of it. Never tear down something that works for the
   sake of unfinished complexity.
4. **Keep components modular and concerns separated.**
5. **Prefer mature, maintained libraries.** Do not rewrite one yourself without
   a clear reason.
6. **Check what the project's existing dependencies already do** before adding a
   package or writing your own. Do not assume a library lacks a capability —
   read its docs and types first.
7. **Make architectural decisions for the long term.** Do not accept a "this way
   for now, we'll swap it later" stopgap.
8. **Look at how mature products solve the same problem.** Use proven patterns
   instead of inventing from zero.

**Exception to rule 1 — anything holding state or money.** A service on a cron
touching a live account, a repo mid-migration, an API with external consumers:
there, deleting an "obsolete" path is an incident, not a cleanup. Rule 1 applies
only behind a test that covers the path being removed.
<!-- ENG-RULES:END -->
