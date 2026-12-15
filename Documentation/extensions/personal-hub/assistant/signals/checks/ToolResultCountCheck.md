# ToolResultCountCheck

`extensions/personal-hub/assistant/signals/checks/ToolResultCountCheck.js`

A check that calls one MCP tool the user named and counts what it returns: failing when there are more results than the entry allows (by default any at all), so a tool that lists recent exceptions or failed jobs becomes a check. Which tool, and how its answer is counted, is the user's settings entry, never code.

## Settings entry

`{ type: 'tool-result-count', id, name, contextId, system, intervalMs, tool, arguments?, countField? (a dot path to the list or number inside the answer), maxCount? (default 0), severityClaim? }`

In the settings section: LABEL "A tool finds nothing to report"; FIELDS `tool` ("Tool name", required), `arguments` ("Arguments (JSON)"), `countField` ("Where the count is"), `maxCount` ("Most results that are fine"). `arguments` may be an object or JSON text (as the form sends it); text that is not a JSON object refuses the entry: "Arguments must be a JSON object, for example {"since": "1h"}".

The answer may be the tool's MCP envelope (text content holding JSON) or the value itself. A list counts its entries; a number is the count.

## Results

- Healthy: no more than `maxCount`.
- Failing "<name> found results": evidence is a line with the count ("N results from <tool> (more than M is a failure)") and up to three samples of what was found, one entry each, cut to 300 characters.
- Error: no `tool` set, no `callTool` given, the tool answered with an error (`isError`), or the answer could not be counted ("Could not count the answer of <tool>").

Give it read-only tools only: a check never changes anything.

## Methods

- `run({ now })`
