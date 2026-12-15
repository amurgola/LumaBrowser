# FileDrop

`core/llm-server/ui/js/chat/main/FileDrop.js`

Drag-and-drop attach: files dropped anywhere on the chat are read through
`api.readDroppedAttachments` and staged like picked ones, with a "Drop to
attach" veil while dragging. A surface with its own drop handling wins by
calling `preventDefault` first; every other file drop is swallowed so Chromium
never navigates the tab to the file.

The veil is a small ResonantView: its host (`VEIL`, `.cm-drop-veil`, the last
child of `.cm-content`) carries `is-on` while `dropping` is true, which chat.css
shows as a flex box; `VEIL_CARD` is the "Drop to attach" card inside it. A drag
counter keeps it up while the pointer crosses child elements, and a window
`dragend` or `blur` takes it down.

## Methods

- `install()`: only when the API reads dropped files (desktop); without that
  there is no veil.
- `FileDrop.hasFiles(event)`.
