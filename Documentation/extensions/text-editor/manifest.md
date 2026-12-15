# manifest

`extensions/text-editor/manifest.js`

The Text Editor add-on's manifest: id `text-editor`, version 0.3.0, distributable. It extends the app's core text editor, so it needs a build that has `context.textEditor` ([TextEditorSurface](../../core/shell/extensions/TextEditorSurface.md)). It requires `core:browser` (to open the editor tab) and `core:database` (its tables `te_documents`, `te_sections`, `te_entities`, `te_digests`; see [DocumentSchema](documents/DocumentSchema.md)) and optionally `ext:personal-hub` (for @mentions of Hub people, contexts, conversations and tasks), and names `main.js`, the classic `renderer.js`, and `routes.js` (mounted at `/api/ext/text-editor`).
