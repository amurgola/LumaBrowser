# McpHttpRouter

`core/network-sharing/webapp/McpHttpRouter.js`

Controller for `/mcp` on the web backend ([WebAppServer](WebAppServer.md)).
Routes only; [McpHttpService](McpHttpService.md) decides who is admitted and
what to answer.

## Routes

- Every request first needs a core API key, or another credential the MCP realm
  accepts (`McpHttpService.credentialOf`, then `isAuthorized(credential, { req })`), else `401 { error }` naming where to get one and how to send it.
- `POST /mcp` with one JSON-RPC message: the reply as JSON, or `202` with no
  body for a notification. The call gets a [ClientAbortSignal](../../shell/rest-gateway/ClientAbortSignal.md),
  so a long tool stops when the client disconnects.
- Any other method: `405` with `Allow: POST` (no server-to-client stream is offered).

## Methods

- `McpHttpRouter.create(service)` returns the Express router.
