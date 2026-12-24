# IdeWebviewFiles

`tools/ide/IdeWebviewFiles.js`

What the two IDE hosts share, in one list, and the one call both builds use to write the page: `index.html` and
`luma.css` copied from `ide/webview`, the CLI's tool grammar under `shared/`, and `app.js` bundled from
`ide/webview/ui/entry.js`. Thin entry: `scripts/lib/ide-webview-files.js` exports this class.

## Methods

- `IdeWebviewFiles.syncPage(root, destDir, by)`: writes the page; returns the file count (4).
- `IdeWebviewFiles.copyPairs()`, `IdeWebviewFiles.syncFiles(root, destDir, pairs, by)`.
- Constants: `PAGE_DIR`, `PAGE_FILES`, `APP_FILE`, `SHARED_FILES`.

## Stylesheet (2026-12-24)

`luma.css` in a built page is generated: `STYLE_SOURCES` joined in order (`ide/webview/luma.css`, then
`core/llm-server/ui/css/text-editor.css`, the styles of the app's text editor on the prompt box). `stylesheet(root)`
returns it; the page tests and [IdePageInliner](../site-replays/IdePageInliner.md) use the same call. `luma.css` maps
the design tokens the editor styles read onto the IDE's colours. `PAGE_FILES` is `index.html` only.
