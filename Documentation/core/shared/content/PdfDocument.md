# PdfDocument

`core/shared/content/PdfDocument.js`

Opens a PDF with pdfjs-dist and returns each page's text through the caller's
item joiner. The one place pdfjs is loaded; used by
[AttachmentPdfText](../../llm-server/ipc/AttachmentPdfText.md) (chat
attachments), [PdfTextExtractor](../../rag/PdfTextExtractor.md) (the RAG index)
and [PdfText](PdfText.md) (web reads).

## Methods (static)

- `readPages(data, joinItems, { maxChars?, load? })` resolves
  `{ pageCount, pages: [{ page, text }] }`, pages in order, `text` being
  `joinItems(items)` for that page's pdfjs text items. With `maxChars`, reading
  stops after the page whose text reaches it, so `pages.length < pageCount`
  means the document was cut. The document is always cleaned up and destroyed;
  pdfjs errors (`PasswordException`, `InvalidPDFException`, ...) propagate.
  `load()` resolves the pdfjs module (a test seam).
- `load()`: the module, loaded once and cached.
- `MODULE_PATH`: `pdfjs-dist/legacy/build/pdf.mjs`.

## Why

The legacy build is required because `build/pdf.mjs` touches `DOMMatrix` at
module scope; it is loaded with `require` (require(esm), Node 22+) and falls
back to `import`. Options are text only (`disableFontFace`, no eval, verbosity
0, which silences the per-document "Indexing all PDF objects" warning), and
pdfjs gets its own copy of the bytes because it detaches the buffer it is
given. The open, page loop and release were duplicated in the two older
extractors; the web reader would have been a third copy.
