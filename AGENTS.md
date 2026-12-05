# AGENTS.md

Codex and other agents: the instructions for this repository are in [CLAUDE.md](CLAUDE.md). Read it before any change. It is the one source for the user and commercial role, ownership and the public contract, commands, architecture, how to change a tool or upgrade Langflow, releases, approvals and the engineering rules. Do not copy its content here.

The rules that break things most often when skipped:

- Stdout belongs to the stdio JSON-RPC stream: log through `logger` only, never `console.log` in `src/`.
- Errors and logs never carry credentials: send every error through `handleError`.
- Publish only by pushing a `v*` tag that matches `package.json` on `master`, and only with the owner's approval; never move a tag.
- Ask the owner before merging to `master`, pushing a `v*` tag or changing the public contract.
