# renderer

`extensions/notes/renderer.js`

Renderer side in the main browser window: registers a toolbar button (label Notes, sprite icon `notebook`, the `i-notebook` symbol in `index.html`) whose press invokes `ext.notes.open`, which opens the notes tab ([NotesTabs](NotesTabs.md)). Publishes `window.__ext_notes`.
