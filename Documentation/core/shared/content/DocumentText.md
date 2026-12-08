# DocumentText

`core/shared/content/DocumentText.js`

Reads a fetched or downloaded document into text a model can page through, or
says in plain words why it cannot. Used by
[PageReader](../../llm-server/chat/web-tools/PageReader.md) (headless reads) and
[DataFileDownloadHook](../../browser/tab-view/DataFileDownloadHook.md) (downloads
diverted from an agent's silent tab).

## Methods

- `DocumentText.read({ kind, bytes, contentType?, name?, truncated? })` resolves
  `{ ok: true, text, description, cutNote }` or `{ ok: false, problem, message }`.
  `kind` comes from [DocumentKind](DocumentKind.md). `message` continues a
  sentence that starts with the address: "is a password-protected PDF, so its
  contents cannot be read", "is a scanned PDF: its pages are images with no text
  layer, ...", "could not be opened as an Excel workbook: the file is damaged or
  ...", "is too large to read here (...)".
- `MAX_BYTES` (32 MB): the download cap for documents. A PDF or workbook cut at
  it (`truncated`) is `too-large` and is never parsed; CSV keeps the rows that
  arrived and says the end is missing.
- `MAX_CHARS` (1,000,000): the text cap passed to every reader.
- `LABELS`: `PDF`, `Excel workbook`, `CSV file`, `TSV file` for messages and
  progress lines.

## Readers

[PdfText](PdfText.md) for `pdf`, [WorkbookText](WorkbookText.md) for `xlsx` and
`xls`, [DelimitedText](DelimitedText.md) for `csv` and `tsv` (decoded with
[ResponseCharset](../../llm-server/chat/safe-fetch/ResponseCharset.md), or as
UTF-16 when the body starts with that byte-order mark, as Excel's "Unicode
text" export does).

## Why

32 MB holds long reports and data workbooks; past it a download costs more than
a model can use. A million characters is about 250,000 tokens, some twenty
parts at the largest reading size, and keeps a cached document bounded in
[PageCache](../../llm-server/chat/web-tools/PageCache.md).
