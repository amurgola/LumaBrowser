# McpHttpService

`core/network-sharing/webapp/McpHttpService.js`

MCP over the streamable HTTP transport for the web backend, so a remote client
(a claude.ai custom connector, any MCP client that takes a URL) can use the
app's tools. Stateless: every POST carries one JSON-RPC message and gets its
reply as plain JSON; there is no session id and no server-to-client stream.
[McpHttpRouter](McpHttpRouter.md) is its controller, mounted at `/mcp` by
[WebAppServer](WebAppServer.md).

## Methods

- `new McpHttpService({ hostService, mcpAggregator })`: `hostService` is the
  SharingHostService (its `verifyCredential`), `mcpAggregator` the app's
  [McpAggregator](../../shell/McpAggregator.md).
- `McpHttpService.credentialOf(req)`: the key a request presents, as a
  [PresentedCredential](../../shared/auth/PresentedCredential.md) or null, read
  from `McpHttpService.SOURCES`: the `Authorization: Bearer` token, then the
  `x-api-key` header, then `?key=` (claude.ai connectors cannot set headers, so
  their key rides in the URL).
- `isAuthorized(credential, { req })`: whether `verifyCredential` accepts it in
  the MCP realm ([AuthRealm](../../shared/auth/AuthRealm.md)`.MCP`). The only
  core verifier serving that realm is the core API key's (Settings > API & MCP).
  Pairing tokens and sharing users' `lumauser_` keys are refused: they serve the
  sharing realm only and grant shared models, not the browser, terminal and
  desktop. An extension's verifier is admitted only if it names the MCP realm.
  `req` tells the verifiers and the activity log where the request came from.
- `answer(message, { signal })`: the JSON-RPC reply, or `null` for a
  notification (the router answers 202).
  - `initialize`: the requested protocol version when it is in
    `McpServer.SUPPORTED_PROTOCOL_VERSIONS`, else the newest; `capabilities: { tools: {} }`;
    `serverInfo: { name: 'luma-browser', version: '1.0.0' }`.
  - `ping`: `{}`.
  - `tools/list`: `mcpAggregator.getAllTools()`, which leaves out the tools
    switched off in Settings > API & MCP.
  - `tools/call`: `mcpAggregator.handleToolCall(name, arguments, { signal })`,
    whose result is returned verbatim (images included). A switched-off or
    unknown tool, a missing name or a throwing handler becomes an
    `McpResult.error` tool result, so the model sees why.
  - Other methods: `-32601`. A message that is not a single JSON-RPC 2.0 object
    with a string `method` (batches included): `-32600` with `id: null`. A throw
    while answering: `-32603`.

## Why

The stdio [McpServer](../../shell/McpServer.md) only serves clients that run on
this PC. A web connector calls from its own servers, so it needs an HTTP
endpoint on the surface that is already published (the web backend), and since
that surface may face the internet the key is required regardless of the local
API's `requireApiKey` setting.
