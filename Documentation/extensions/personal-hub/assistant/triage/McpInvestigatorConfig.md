# McpInvestigatorConfig

`extensions/personal-hub/assistant/triage/McpInvestigatorConfig.js`

One MCP investigator as the user configures it in `AssistantSettings.investigators`, validated and completed with defaults. Plain data, so a new investigator is configuration, never code (P7, P8).

| Field | Meaning | Default |
|---|---|---|
| `id` | stable id, used as the evidence source | required |
| `label` | how its evidence reads ("Recent exceptions") | the id |
| `contexts` | context ids or names it serves | `[]` (every context) |
| `systems` | systems it speaks for | `[]` (any) |
| `sourceKinds` | SourceKind values it looks into | `["Person"]` |
| `tool` | the connector tool name as LumaBrowser lists it (`mcp__<server>__<tool>`) | required |
| `args` | tool arguments; strings may hold `{since}`, `{until}`, `{lookbackMinutes}`, `{system}`, `{context}`; a value that is exactly `{lookbackMinutes}` is sent as a number | `{}` |
| `lookbackMinutes` | the window ending now | 60 |
| `read.list` | dotted path to the list in the JSON answer; empty: the answer is the list | `""` |
| `read.text` | fields joined into each evidence line (a string or a list) | the whole entry as JSON |
| `read.time` | field with the entry's time; older entries are dropped | none |
| `read.url` | field with a link | none |
| `minimumFound` | entries needed to confirm | 1 |
| `maxEvidence` | entries kept as evidence | 5 |

## Methods

- `static from(raw)`: a frozen, complete config; throws naming the field that is wrong.
