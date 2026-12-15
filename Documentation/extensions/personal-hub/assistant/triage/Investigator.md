# Investigator

`extensions/personal-hub/assistant/triage/Investigator.js`

Base of a pluggable investigator (workstream B): one per source or system it can look into (the first is an exceptions check through an MCP connector). Triage runs every investigator that applies to an item and adds what it finds as evidence. A new investigator is one subclass.

## Contract

```text
Contract (frozen):
  id -> string: stable, used as Evidence.source.
  appliesTo(item) -> boolean: whether it can say anything about this InboundItem (by context, system, channel).
  investigate(item) -> Promise<{ evidence: [Evidence], confirmed: true | false | null, severityHint: Severity |
    null, note }>: confirmed true when it found the problem, false when it found the system healthy, null when it
    could not tell. Must resolve (a failure is { evidence: [], confirmed: null, note: why }), never reject.
Never: sends a message, changes anything it looks at.
```

## Implementations

- [McpConnectorInvestigator](McpConnectorInvestigator.md): any read-only tool of a connected MCP server, configured by data (`AssistantSettings.investigators`). Triage runs investigators through [InvestigationRound](InvestigationRound.md), which also enforces the time limit and turns a failure into a note.

## Methods

- `get id`
- `appliesTo(item)`
- `investigate(item)`
