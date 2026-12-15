# EditorTabs

`extensions/text-editor/EditorTabs.js`

Opens the editor page in a browser tab, or brings its open tab to the front.

## Methods

- `url()`: `<gateway>/api/ext/text-editor/page/` on 127.0.0.1 (the address core signs an app tab's own requests for). Throws `API_OFF` while the local API is switched off.
- `open()` -> `{ tabId, url }`.
