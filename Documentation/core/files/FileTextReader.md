# FileTextReader

`core/files/FileTextReader.js`

Reads a file on disk as text a model can page through, for the `files_read` tool
([FilesMcpTools](FilesMcpTools.md)).

- Plain text comes as it is. A PDF, an Excel workbook, CSV and TSV go through
  [DocumentText](../shared/content/DocumentText.md), the reader that reads them from the web;
  [DocumentKind](../shared/content/DocumentKind.md) tells them apart.
- A folder, a file over 32 MB and a file that holds no text are refused with a sentence that says why.
- The last four files read are kept (`KEPT_FILES`), so asking for the next part does not parse the file again. A kept
  copy is used only while the file's date and size are unchanged.

## Methods

- `new FileTextReader({ fs, readDocument })`.
- `read(filePath, { offset, maxChars })` -> `{ text, offset, totalChars, nextOffset, description, note }`. A part is
  20000 characters unless asked, at most 100000; `nextOffset` is null on the last part. Throws an Error whose message
  says why the file cannot be read.
