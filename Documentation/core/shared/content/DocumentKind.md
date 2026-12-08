# DocumentKind

`core/shared/content/DocumentKind.js`

Says which readable document a response or a download is: `pdf`, `xlsx`, `xls`,
`csv`, `tsv`, or null. Used by [PageReader](../../llm-server/chat/web-tools/PageReader.md),
[DataFileRender](../../browser/DataFileRender.md) and
[DataFileDownloadHook](../../browser/tab-view/DataFileDownloadHook.md).

## Methods (static)

- `of({ contentType, filename, url, bytes })`:
  - With `bytes`, the content decides. A body that opens as an HTML page
    (`<!doctype html` or `<html`) is null first, so an article that quotes the
    PDF header is not taken for a PDF. Then `%PDF-` in the first kilobyte is a PDF;
    a zip naming `xl/workbook.` is an `.xlsx`; an OLE container is an `.xls`
    when it is labelled Excel or names a `Workbook`, `Book` or
    `EncryptedPackage` stream. Otherwise binary bytes, an HTML content type or an
    HTML body give null, and text is CSV/TSV when its extension or type says so.
  - Without `bytes` (a download that has not arrived), a specific content type
    decides; a generic one (empty, octet-stream, `binary/octet-stream`,
    `application/download`, `text/plain`) defers to the extension of the file
    name, then of the URL path (query and hash ignored).
- `isDelimited(kind)`: CSV or TSV.
- `isBinary(bytes)`: a NUL byte in the first 8,000 bytes, unless the body starts
  with a UTF-16 byte-order mark.

## Why

Servers often label documents `application/octet-stream`, and an Excel type
(`...openxmlformats...`) once passed for XML and sent a workbook to a browser
tab, where it became a download. Magic numbers win over labels, and a label is
not trusted over the bytes: a `.pdf` address that answers with an HTML error page
is a page, not a PDF.
