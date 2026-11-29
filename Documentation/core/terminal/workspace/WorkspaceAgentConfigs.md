# WorkspaceAgentConfigs

`core/terminal/workspace/WorkspaceAgentConfigs.js`

The per-CLI files of a terminal workspace ([TerminalWorkspace](TerminalWorkspace.md)), each checked against the CLI's
documentation on 2026-11-28:

| File | For | What it does |
|---|---|---|
| `CLAUDE.md` | Claude Code | `@AGENTS.md`: Claude Code reads CLAUDE.md first (and only CLAUDE.md before v2.1.277) and expands `@` imports. |
| `GEMINI.md` | Gemini CLI | `@./AGENTS.md`, Gemini's import syntax. |
| `.mcp.json` | Claude Code, Copilot CLI | `mcpServers` with a `type: "stdio"` entry; both read this project file. |
| `.claude/settings.json` | Claude Code | `enabledMcpjsonServers: ["luma-browser"]`: once the user trusts the folder, the project server starts without a second approval prompt. Claude Code ignores it in an untrusted folder. |
| `.gemini/settings.json` | Gemini CLI | `mcpServers`; loaded only in a trusted folder. |
| `.codex/config.toml` | Codex | `[mcp_servers.luma-browser]` (written with `TomlRenderer`); loaded only in a trusted project. |
| `opencode.json` | opencode | `mcp.luma-browser` as `{ type: "local", command: [...], enabled, environment }`, the 1.x layout. opencode 1.2 rejects the V2 `mcp.servers` layout its current docs show. |
| `.aider.conf.yml` | aider | `read: AGENTS.md` (aider has no MCP; the REST API in AGENTS.md is its way in). |

Pre-approval of the project server is on because the owner chose a frictionless start (2026-11-29). Claude Code
honours `enabledMcpjsonServers` only once the folder is trusted. The other CLIs have no separate server prompt to
pre-answer: Gemini CLI, Codex and Copilot CLI load a project server as soon as the folder is trusted, and opencode
loads it without asking. Nothing trusts the folder, and nothing skips the confirmation of individual tool calls: no
Gemini `trust` on the server, no Codex approval mode, no opencode permissions.

Codex, opencode and Copilot CLI read `AGENTS.md` themselves. Copilot CLI also reads `CLAUDE.md` and `GEMINI.md` and
removes duplicate instructions. Every MCP entry carries its environment explicitly: Codex and Copilot CLI pass a
stdio server only a few inherited variables.

## Methods

- `WorkspaceAgentConfigs.files(name, { command, args, env })` -> `{ relative path: text }`.
