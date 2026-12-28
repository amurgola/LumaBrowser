# ui/panel

`extensions/desktop-integration/features/lumabyte/ui/panel.html`, `panel.css`, `panel.js`

The conversation, in the activity island's identity: Luma's tokens, the
`--surface-pop` sheet with a hairline rim and ember underglow, the island's rim
comet while a reply is on the way, its speaking bars beside the status line. It
follows the app's light or dark theme.

- Header: the Luma mark, "Lumabyte", the window it is attached to (the title,
  prefixed with the app name when the title does not already say it), and the
  tools: New chat (a labelled button, hidden while the thread is empty),
  continue in LumaBrowser, detach, hide.
- The thread renders with the chat's `MarkdownRenderer` (streaming mode while a
  reply arrives); each reply notes what it looked at. A new thread shows three
  starters ("What am I looking at?", ...) and, when there is one, "Continue the
  last conversation" with its message count and age (`panel.resume`).
- Actions Lumabyte takes show as step lines above its answer (a dot that
  settles to done, or the failure in amber).
- Composer: Enter sends, Shift+Enter is a new line; the send button turns into
  Stop while busy. The line under it says what each message will carry and what
  Lumabyte can do (act, read files), or why it cannot (no model, a model that
  cannot see images); its tooltip adds details.
- Esc hides the panel. Talks only through `window.lumabyte`.

## Structure

`panel.js` is the `LumabytePanel` class: one `ResonantView` bound over
`panel.html`'s own markup (mounted on `document.body`). `panel.html` loads
`core/llm-server/ui/resonant.js` by relative path before the module (a page
opened from a file, like the palette; see
[resonant](../../../../../core/llm-server/ui/resonant.md)). The state carries the
side and sheet classes, the attached window line, the header tools, the thread
items, the status line, the draft, the send or Stop button and the "sees" line.

- Thread items are one list (`items`) drawn with `lbItem` and its kinds:
  `lbItem` (a reply: the markdown renderer's html plus its meta line, drawn
  with `res-html`; the one html sink, because the renderer produces html),
  `lbItem:user` (text), `lbItem:steps` (step lines, `lbStep`) and
  `lbItem:empty` (the starters, `lbStart`, and the resume button). Items keep
  their key while a reply streams, so the row is patched in place.
- Left imperative: the textarea autosize (measures `scrollHeight`) and the
  scroll to the bottom.
