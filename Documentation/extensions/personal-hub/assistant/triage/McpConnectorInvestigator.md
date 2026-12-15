# McpConnectorInvestigator

`extensions/personal-hub/assistant/triage/McpConnectorInvestigator.js`

An [Investigator](Investigator.md) that looks into a system through a tool of a server connected in the MCP Connector extension, configured entirely by data ([McpInvestigatorConfig](McpInvestigatorConfig.md)). Nothing about any company, server or tool is in code (P8): the user's settings name them.

- `appliesTo(item)`: the item's source kind is one it serves (default Person), its context is one of `contexts` (by id or by name through `contextName`; an empty list serves every context) and, when `systems` is set and the item names a system, that system is listed.
- `investigate(item)`: calls `callTool(config.tool, args)` with the placeholders filled in (`{since}` and `{until}` for the lookback window ending now, `{lookbackMinutes}`, `{system}`, `{context}`), reads the answer with [McpToolAnswer](McpToolAnswer.md), drops entries whose `read.time` is older than the window, and returns:
  - at least `minimumFound` entries: `confirmed: true`, a summary Investigation evidence ("Recent exceptions: 2 found in the last 60 minutes.") and up to `maxEvidence` entries as Investigation evidence (text from `read.text`, link from `read.url`, time from `read.time`);
  - fewer: `confirmed: null` with the summary evidence ("none found"); a quiet log does not prove the system healthy;
  - a failed call, an error answer, text that is not JSON or no list at `read.list`: `{ evidence: [], confirmed: null, note: 'Recent exceptions: could not check (why).' }`. Never rejects.
- `severityHint` is always null.
- It only reads. The configured tool must be one that changes nothing; the investigator never sends anything.

## Construction

`constructor({ config, callTool, now, contextName = () => '' })`: `config` is validated with McpInvestigatorConfig.from; `callTool(toolName, args)` returns the MCP answer (in the app, `McpClientManager.callTool` of the MCP Connector; in tests, a fake).

## Methods

- `static fromSettings(configs, { callTool, now, contextName })`: `{ investigators, problems }`; a broken config is skipped and its reason listed.
- `get id`, `appliesTo(item)`, `investigate(item)`.

See the settings example in [TriageService](TriageService.md#investigator-settings).
