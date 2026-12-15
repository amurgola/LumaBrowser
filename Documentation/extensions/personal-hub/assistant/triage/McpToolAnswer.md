# McpToolAnswer

`extensions/personal-hub/assistant/triage/McpToolAnswer.js`

Reads an MCP tool call's answer (`{ content: [{ type: 'text', text }], structuredContent?, isError }`) into the entries an investigator looks at.

## Methods

- `static entries(answer, listPath)`: `{ entries }` from `structuredContent` or the JSON text, at the dotted path (empty: the answer itself); `{ error }` for no answer, an error answer, text that is not JSON, or no list at the path.
- `static field(value, path)`: the value at a dotted path.
