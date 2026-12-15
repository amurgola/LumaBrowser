# renderer

`extensions/text-editor/renderer.js`

The add-on's classic renderer script (no imports, as the shell loads a distributable add-on's renderer). It registers `window.__ext_text_editor`, whose `activate(context)` adds a toolbar button (icon `i-pen` from the shell sprite in `index.html`) that invokes `ext.text-editor.open`.

The browser toolbar is hidden while the LLM tab is in front, so the button shows on web tabs.
