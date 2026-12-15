# NotesTabs

`extensions/notes/NotesTabs.js`

Opens the notes page (`/api/ext/notes/page/` on 127.0.0.1, the address core signs an app tab's requests for) in a browser tab, or brings its open tab to the front. Throws `API_OFF` while the local API is off. The same shape as the Text Editor's EditorTabs.

## Methods

- `constructor({ browser, gatewayInfo })`; `url()`; `open()` -> `{ tabId, url }`.
