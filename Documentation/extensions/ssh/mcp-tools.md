# mcp-tools.js (ssh entry)

`extensions/ssh/mcp-tools.js`

The MCP tools entry the manifest names: exports `{ tools, handler }` with
[SshTools](SshTools.md)`.TOOLS` and a handler that calls
`SshTools.handle(main.getService(), toolName, args)`. The service is read on every call, so
the tools answer "not active" while the add-on is switched off and work again once it is on.
