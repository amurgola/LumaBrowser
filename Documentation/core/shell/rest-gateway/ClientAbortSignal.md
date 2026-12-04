# ClientAbortSignal

`core/shell/rest-gateway/ClientAbortSignal.js`

An `AbortSignal` that fires when the HTTP client goes away before its reply
was written, so long work nobody waits for any more can stop.

- `for(res)` (static): listens for the response's `close`; a close after a
  finished reply (`writableFinished`) is not an abort.

Used by [McpProxyRoutes](McpProxyRoutes.md) (passed as `opts.signal` to every
MCP tool call) and `/api/image`
([ImageApiRoutes](../../image-server/api/ImageApiRoutes.md)).
