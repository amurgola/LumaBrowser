# DataFileRender

`core/browser/DataFileRender.js`

Turns a CSV/TSV download into a self-contained HTML page that renders inline in
the tab instead of triggering a save dialog, and shows a document's extracted
text the same way for the downloads an agent's silent tab diverts.

## Methods

- `DataFileRender.isRenderableDataFile({ mimeType, filename, url })` returns
  true when [DocumentKind](../shared/content/DocumentKind.md)`.of` (labels only)
  says CSV or TSV: a CSV/TSV MIME type (parameters such as `; charset=`
  ignored), or a generic MIME (empty, octet-stream, `application/download`,
  `text/plain`) when the filename or URL path ends in `.csv`/`.tsv`.
  Everything else falls through to the normal download path.
- `DataFileRender.buildDataFileHtml(text, { filename, byteLength })` returns a
  complete HTML document: a header bar with the filename, a row/size summary
  and a Download button, then the raw text in a `<pre>`. `filename` defaults to
  `data.csv`; `byteLength` defaults to the UTF-8 length of `text`. A
  `sourceUrl` field is accepted but unused (the legacy caller passes it).
- `DataFileRender.buildDocumentHtml(text, { filename, summary })`: the same page
  with no Download button (the text is what was read from the file, not the
  file), `summary` in the header (for example `PDF document, 43 pages`).
- `DataFileRender.DEFAULT_FILENAME` (`data.csv`). The CSV/TSV type and extension
  rules now live in DocumentKind, shared with the web reader.

## Why

Chromium treats `text/csv` as an attachment and downloads it. That is hostile
to the in-app agent, which navigates to a CSV and reads it with `get_source`:
a download leaves the tab with no DOM and prompts for a save path the agent
cannot answer.

The body is the RAW file text in one monospace block. The agent's `text`
extraction collapses runs of whitespace but keeps commas and newlines, so raw
CSV survives fully parseable; a prettified `<table>` would lose its delimiters.
The same text is embedded base64-encoded as the Download payload, because
re-fetching the URL would only trigger this inline render again. Detection is
conservative: anything not clearly CSV/TSV (zip, PDF, binaries) downloads as
before. The row count is a newline count and purely cosmetic.
