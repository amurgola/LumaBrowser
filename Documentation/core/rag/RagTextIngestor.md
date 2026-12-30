# RagTextIngestor

`core/rag/RagTextIngestor.js`

Ingests text the user typed or pasted into a knowledge base scope of a
[RagStore](RagStore.md), as one document named by its title.

## Methods

- `new RagTextIngestor(store)`.
- `ingest({ title, text }, scope)` resolves
  `{ success, documentId?, chunks?, deduped?, error? }` and never rejects:
  1. The text is trimmed and its line ends made `\n`; empty:
     `There is no text to add.`
  2. Its SHA-256 already stored in this scope:
     `{ success: true, documentId, chunks: 0, deduped: true }` (the title is not part of the hash).
  3. Otherwise [RagPageWriter](RagPageWriter.md)`.write` stores it as one page.
  Any thrown error becomes `Ingest failed: <message>`.
- `RagTextIngestor.titleFor(title, body)`: the given title, else the text's
  first non-empty line without its Markdown heading marks, else `Pasted text`;
  cut to `TITLE_MAX` (80) characters with an ellipsis.
- `RagTextIngestor.TITLE_MAX`, `UNTITLED`.
