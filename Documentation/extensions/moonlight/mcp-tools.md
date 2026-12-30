# mcp-tools

`extensions/moonlight/mcp-tools.js`

MCP tools entry of the Moonlight add-on, loaded by name from the manifest and registered by core as the source
`ext.moonlight`.

## Exports

- `tools`: [MoonlightToolSet](tools/MoonlightToolSet.md)`.TOOLS`.
- `handler(toolName, args)`: answered by the running extension's [MoonlightToolCalls](tools/MoonlightToolCalls.md).
