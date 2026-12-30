# RagDocumentImporter

`core/rag/RagDocumentImporter.js`

Adds documents to the knowledge base for the management UI: one
`ragService.ingestFile(path, { scope })` call per file, in order, or one
`ragService.ingestText` call for typed text.

## Methods

- `new RagDocumentImporter(ragService, { getMainWindow?, showOpenDialog? })`.
  `showOpenDialog(win, options)` defaults to Electron's `dialog.showOpenDialog`.
- `pickAndIngest()` opens a multi-select dialog ("Add documents to the knowledge
  base"; the extensions of [DocumentParser](DocumentParser.md)`.supportedExtensions()`) parented to the main window, and
  ingests the picks into scope `kb`. Cancelled: `{ success: true, results: [], canceled: true }`.
- `pickFolderAndIngest()` does the same with a folder dialog: every supported
  document under the picked folder, recursively.
- `addText({ title?, text, scope? })` stores typed or pasted text in `scope`
  (default `kb`). One result, its `path` being the title or `Pasted text`.
- `ingest({ path? , paths?, scope? })` ingests one path or a list into `scope`
  (default `kb`); `{ success: false, error: 'No path(s) provided.' }` when there are none.
  A folder path stands for every supported document inside it, recursively
  ([KnowledgePathExpander](KnowledgePathExpander.md)); a folder without documents
  yields one failed result for that folder.
- All return `{ success: true, results: [{ path, ...ingestFile result }] }`, one per document.
- `RagDocumentImporter.DIALOG_OPTIONS`, `FOLDER_DIALOG_OPTIONS`, `DEFAULT_SCOPE`.
