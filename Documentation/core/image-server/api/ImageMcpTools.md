# ImageMcpTools

`core/image-server/api/ImageMcpTools.js`

The `image_*` MCP tools (aggregator source `core.image`) for external agents,
routed to [ImageApiService](ImageApiService.md). Registered in
`app/browser/CoreMcpTools.js`.

The in-app chat agent has its own `generate_image` and `edit_image` (conversation
artifacts), so `core.image` is one of `AgentToolCatalog.MIRROR_SOURCES` and
never reaches the chat's tool list.

## Tools

- `image_generate` (mutating): `prompt` (required), `model`, `width` +
  `height` or `aspect`, `count`, `seed`, `steps`, `cfgScale`, `sampler`,
  `scheduler`, `negativePrompt`, `timeoutSeconds`.
- `image_edit` (mutating): `prompt` (required), `image` or `imagePath`,
  `mask` or `maskPath`, `references: [{ image | imagePath, use }]`, `model`
  (edit-capable), `frame`, `anchor`, `strength` (img2img fallback only),
  `keepUnchanged`, and the same per-run settings.
- `image_models`: the listing of `ImageApiService.models()` as structured text.

## Replies

A picture reply is one `{ type: 'image', data, mimeType }` part per picture and
one text part from `summary(reply)`: what was made, the model (and the edit
mode), the time, each picture's size and seed, the sampler settings, the
notes, and that nothing was saved. A failure is `McpResult.error`.

The handler's third argument carries `signal` from the MCP proxy
(`ClientAbortSignal`), so a caller that disconnects stops its render. The
stdio MCP server has no progress or cancel channel to forward, so calls only
wait.
