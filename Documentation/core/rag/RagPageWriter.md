# RagPageWriter

`core/rag/RagPageWriter.js`

Stores parsed pages as one knowledge-base document of a [RagStore](RagStore.md).
Shared by [RagFileIngestor](RagFileIngestor.md) and
[RagTextIngestor](RagTextIngestor.md), which decide what the document is
called and whether it is already stored.

## Methods

- `new RagPageWriter(store)`.
- `write({ scope, filename, sha256, pages })` (`pages`: `[{ page, text }]`):
  1. [TextChunker](TextChunker.md)`.chunkDocument`; no chunks:
     `{ success: false, error: 'File parsed but produced no chunks.' }`.
  2. When [RagEmbedder](RagEmbedder.md) is configured, each chunk gets its
     vector (a null reply leaves them lexical-only).
  3. `addDocument` and `addChunks`:
     `{ success: true, documentId, chunks: <count>, deduped: false }`.

It does not catch: the ingestors turn a thrown error into their own
`Ingest failed: <message>`.
