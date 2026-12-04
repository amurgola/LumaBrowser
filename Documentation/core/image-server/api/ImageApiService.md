# ImageApiService

`core/image-server/api/ImageApiService.js`

Image generation and editing for callers outside a chat: the `image_*` MCP
tools ([ImageMcpTools](ImageMcpTools.md)) and the `/api/image` routes
([ImageApiRoutes](ImageApiRoutes.md)). Built once in
`app/browser/CoreMcpTools.js`, so both surfaces share one queue. The image
router and image service are read per call (`global.__lumaImageRouter`,
`global.__lumaImageServerService`), because they are published after the
gateway starts.

Nothing is saved: the app keeps no images made outside a conversation, so the
caller gets the bytes (`saved: null` in the reply).

## Methods

- `generate(input, { signal })`: checks the call
  ([ImageApiInputs](ImageApiInputs.md)), checks a named `model` is an
  installed generation model, sizes an `aspect` on the model's native area and
  grid (`router.getFrameSizes`, then `EditFrames.resolveFrame`), and renders
  `count` pictures (seeds count up from the first) through
  [ImageRenderCall](ImageRenderCall.md). Per-run quality fields the caller set
  are listed in `explicitSettings`, so they beat the model's saved tune
  (`ImageTuneLayer`). A later picture of a count that fails returns the ones
  made, with the failure as a note.
- `edit(input, { signal })`: reads the source, the optional mask and the
  references (base64 or local files), checks a named `model` is an installed
  edit-capable model (a dedicated or a unified one; it becomes the `edit`
  pick), and plans the edit with
  [ImageEditPlanner](../../llm-server/chat/bridge/tools/media/ImageEditPlanner.md),
  the same code the chat's `edit_image` runs. A mask becomes a painted-region
  record (`id: 'mask'`); references are capped at the family's maximum, the
  rest counted as dropped. The caller's settings are laid over the planned
  request; the render goes through `ImageEditPlanner.finish`, and
  [ImageEditNotes](ImageEditNotes.md) says what was done. The reply adds
  `mode` (`edit-model`, `unified`, `img2img`, `remote-editor`).
- `models()`: one row per installed model id (`generate`, `edit`,
  `defaultFor`; video models left out), the defaults, `editRoute` (how an edit
  with no model named would run, from `EditModelChoice`), `remote` (whether a
  paired peer serves generation or editing) and `enabled`.

Replies: `{ success: true, tool, model, images: [{ base64, mime, width,
height, seed }], settings, ms, notes, saved }`, or `{ success: false, error,
status }` with 400 for a call it refuses, 503 with no image server, and the
render statuses of ImageRenderCall. A width or height the runtime leaves out
is read off the picture's header.

The whole call (queue wait, model load and render) has one deadline
(`timeoutSeconds`, default 280 s, below the stdio MCP server's 300 s).
