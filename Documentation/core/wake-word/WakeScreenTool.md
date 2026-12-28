# WakeScreenTool

`core/wake-word/WakeScreenTool.js`

The wake assistant's eyes: the session tool `look_at_screen`, which hands the model a picture of the window in front
for questions whose answer is on the user's screen and not in the window's title ("what quest am I on?").

## Methods

- `new WakeScreenTool({ capture?, encode })`: `capture()` resolves `{ png: Buffer }` or null and defaults to
  [WakeScreenContext](WakeScreenContext.md)`.capture()`; `encode(png)` returns `{ base64, mimeType }` at a size a model
  can take ([WakeWordFeature](WakeWordFeature.md) scales to 1568 px on the longest side and stores JPEG).
- `definition()`: `{ name: 'look_at_screen', description, inputSchema, handler }`, the shape a mode turn's `tools`
  carries. No arguments, and not `mutating`: looking changes nothing, so it asks no approval.
- `look()` resolves `{ success: true, message, imageBase64, mimeType }`, or `{ success: false, error }` when nothing
  could be captured or the capture or the encoding threw.
- Statics: `NAME`, `DESCRIPTION`, `FAILED`.

## Behaviour

The agent loop shows a tool result's `imageBase64` to the model for its next reply.
[WakeMode](WakeMode.md) offers the tool only on a turn whose model can see pictures, while someone can capture the
screen (the Desktop Integration add-on's [FrontWindow](../../extensions/desktop-integration/shared/FrontWindow.md) on
KDE Wayland). The picture goes to the chat model the user selected, which may be a remote one.
