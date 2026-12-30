# mcp-tools

`extensions/models-3d/mcp-tools.js`

MCP tools entry of the 3D Models add-on: the same tools reach the in-app chat agent and outside MCP clients.

## Exports

- `tools`: [Models3dToolSet](tools/Models3dToolSet.md)`.TOOLS`.
- `handler(toolName, args, opts)`: answered by the one [Models3dToolCalls](tools/Models3dToolCalls.md) this file holds.
- `bind(services)`: called by [Models3dExtension](Models3dExtension.md) on activate, and with `null` on deactivate.
