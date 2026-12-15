# manifest

`extensions/notes/manifest.js`

The Notes extension's manifest: id `notes`, version 0.1.0, `distributable: false` (part of the core app, bundled in app.asar). It needs `context.textEditor` ([TextEditorSurface](../../core/shell/extensions/TextEditorSurface.md)); it requires `core:browser` (to open its tab) and `core:database` (settings only: the vault folder, see [VaultLocation](vault/VaultLocation.md)), and names `main.js`, the module `renderer.js`, and `routes.js` (mounted at `/api/ext/notes`).
