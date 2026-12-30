# SshTools

`extensions/ssh/SshTools.js`

The `ssh_*` MCP tools the chat agent and external MCP clients use, and the handler that
routes each call to [SshService](SshService.md). The tools only use saved connections; the
user manages them in the Setup tab, so no secret ever passes through a model.

## Tools

| Tool | Arguments | Reply |
| --- | --- | --- |
| `ssh_list_connections` | none | `{ connections: [{ id, name, target: 'user@host:port', status, error? }] }` |
| `ssh_run` (`mutating`) | `connection`, `command`, `timeout_seconds?` (default 60, max 600) | plain text: a head line, then the output as printed |
| `ssh_connect` | `connection` | the brief row, or an error result `Could not connect to "<name>": <reason>` |
| `ssh_disconnect` | `connection` | the brief row |

`connection` is a saved connection's name or id. `ssh_run` connects by itself, so
`ssh_connect` is only for checking or retrying a sign-in.

The `ssh_run` head line is `[ssh <name> | <ending>]` where the ending is `exit code <n>`,
`stopped: still running when the wait ended`, `ended by signal <NAME>` or
`no exit code: the connection closed before the command finished`; when the output was cut
to its tail it adds how many bytes there were and where the full log is on the user's
computer. The output follows as text, so newlines reach the model as newlines.

## Methods (all static)

- `handle(service, toolName, args)`: `service` is `main.getService()`. Never throws: an
  inactive add-on (`The SSH extension is not active`), an unknown tool and a refused call are
  [McpResult](../../core/shell/McpResult.md)`.error` results.
- `TOOLS`, `HANDLERS`, `CONNECTION` (the shared `connection` property).

## Among the agent's tools

- Host-only: [HostOnlyTools](../../core/llm-server/chat/router/HostOnlyTools.md) withholds
  every `ssh_` tool from a turn run for someone else.
- `ssh_run` is a command tool in
  [CommandCallAssessor](../../core/llm-server/chat/approval/CommandCallAssessor.md) (dialect
  `bash`): read-only lines skip the approval card, changes ask, mass-destructive ones ask
  every time, forbidden ones are refused.
- One lazy group: source `ext.ssh` in
  [MergedSourceTable](../../core/llm-server/chat/tool-groups/MergedSourceTable.md).
