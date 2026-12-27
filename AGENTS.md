# langflow-mcp

`langflow-mcp-server` (npm, MIT) lets an MCP client such as Claude Code, Codex or Cursor build, run and administer Langflow flows. It offers typed Langflow API operations, plus `get_api_schema` and the guarded `request_api` for every other endpoint, over stdio or Streamable HTTP.

## Who it serves

- **User:** a developer or team that runs Langflow and drives it from a coding agent. The server must work with the Langflow version they run, keep working when Langflow updates, and leave the agent's context free. The default discovery mode therefore shows only three tools.
- **Commercial role:** the package is free and earns trust among AI engineers. The README section "From the makers" leads them to NoBrainer.Tech Flow and the paid AI-Native Engineering Workflow. Keep that section and its `utm_campaign=langflow-mcp` links, because that is how the traffic is measured.
- **What comes first:** a broken install, a contract break, an outdated Langflow target or a credential leak goes before any new feature. Support for a new Langflow release within a day is what users notice most.
- **README:** its first screen is the shop window. Give the result first and put proof next to each claim.

## How the parts fit

`src/mcp/index.ts` picks the transport (`MCP_MODE`) and the tool surface (`LANGFLOW_TOOL_MODE`). The three surfaces share one client, `src/services/langflow-client.ts`:

- `standard`: one tool for each operation (`tools.ts`, `validation.ts`, `server.ts`);
- `discovery`, the default: search, read and call the standard tools (`discovery.ts`);
- `consolidated`: grouped tools with an `action` (`server-consolidated.ts`, `tools-consolidated.ts`, `validation-consolidated.ts`).

A new operation goes into the client, the standard surface and the consolidated surface, or users of one mode do not get it. Test what is sent on the wire, as `src/__tests__/services/*-wire.test.ts` do, because a mocked client does not show a wrong request.

## Commands

Development needs Node.js 22.12 or newer in the 22.x line, or 24.x (Vitest needs it). The published package supports Node.js 20, so do not use newer APIs in `src/`.

```bash
npm ci
npm run build                                   # needed before the smoke test
npm run typecheck
npx vitest run                                  # all tests; add a path for one file
node scripts/smoke-package.mjs                  # installs the packed release; both transports, all modes
node --test scripts/publish-release.node-test.mjs
npm audit
node .github/scripts/check-langflow-release.mjs # supported and latest Langflow
npm run dev:http                                # local HTTP server with reload; keeps running
```

## Traps

- **Public contract:** tool names and input schemas, resource URIs, environment variables, CLI behaviour, documented responses and the exports of `src/index.ts`. Users have these in their own configuration, so a change breaks installs that we cannot see. Internal code has no such promise: delete what is obsolete there.
- **Stdout belongs to the stdio JSON-RPC stream.** Log through `logger`; one `console.log` in `src/` breaks every stdio client.
- **Errors go through `handleError`,** which redacts secrets. A stream error leaked the `x-api-key` header before 4.13.3.
- **Langflow upgrade:** compare the old and new tag in `langflow-ai/langflow` for every endpoint the client calls. Keep the README phrase `targets Langflow API version **X.Y.Z**`, because the weekly API watch reads it. The version also stands in the `package.json` description and in the fixtures of the smoke script and tests.
- **Versions:** npm `4.<minor>.<patch>` targets Langflow `1.<minor>.x`.

## Releases

A release is a `v*` tag on `master` that matches `package.json`. The tag publishes to npm without a token and creates the GitHub Release. Before it, check that the README names the latest stable Langflow. After it, read back `npm view langflow-mcp-server@X version gitHead dist.attestations.provenance.predicateType` and `dist-tags.latest`. If the job fails, run it again on the same tag. Never move a tag or publish twice, because npm does not accept a version again. The way back is a new patch version. Details: `RELEASING.md`.

## Who decides

Branches, pull requests, issues, review replies and a second run of a failed job need no approval. The owner decides on:

- a merge to `master`: branch protection asks for an approving review, so it takes an admin override;
- a `v*` tag, because it publishes to npm;
- a change to the public contract, with the matching version bump;
- deleting a remote branch or tag that is not your own merged branch.
