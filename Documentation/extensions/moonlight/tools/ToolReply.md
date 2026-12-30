# ToolReply

`extensions/moonlight/tools/ToolReply.js`

Builds the MCP result envelope the `moonlight_*` tools answer with, in the shape core's own tools use.

## Methods

- `ToolReply.done(data)`: `{ success: true, data }` as JSON text, with the same object as `structuredContent`.
- `ToolReply.error(message)`: `{ success: false, error }` as JSON text with `isError: true`. It carries no `structuredContent`, since a failure is not a typed result.
- `ToolReply.image(png, caption)`: a PNG Buffer as an image part, then the caption as text.

## Why

The add-on keeps its own copy, as the other add-ons do, so it never depends on another one being installed.
