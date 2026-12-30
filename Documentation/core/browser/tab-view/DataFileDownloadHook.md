# DataFileDownloadHook

`core/browser/tab-view/DataFileDownloadHook.js`

Watches a session's downloads: CSV/TSV files render inline in the tab that asked
for them; everything else goes to the downloads shelf. An agent's silent tab
never makes a user-facing download: a PDF, workbook or CSV becomes its extracted
text, anything else is refused.

## Methods

- `new DataFileDownloadHook({ registry, downloads, closeTab, documentText? })`;
  `documentText` defaults to [DocumentText](../../shared/content/DocumentText.md).
- `attach(entry)`: called by TabViewManager for every new tab: `install` on the
  tab's session and, for a silent tab, the PDF viewer check below.
- `install(session)`: one `will-download` listener per session (flagged on the
  session object, so shared and private partitions are each hooked once).

## Behaviour

A silent tab (the registry entry's `silent`, as
[SilentTab](../../llm-server/chat/web-tools/SilentTab.md) opens them) comes first:

- [DocumentKind](../../shared/content/DocumentKind.md)`.of` on the item's MIME
  type, file name and URL. Not a document: `event.preventDefault()` in
  `will-download`, so there is no save prompt, no shelf entry and no file.
- A document announced larger than `DocumentText.MAX_BYTES` (32 MB) is refused
  the same way and the tab shows "This file is larger than the 32 MB limit...".
- Otherwise it is diverted to a temp file; one that grows past the cap while
  downloading is cancelled and its temp file removed. When done, the temp file
  is read and deleted, the bytes re-classified, DocumentText reads it, and
  `DataFileRender.buildDocumentHtml` shows the text (with its cut note) or the
  reason it could not be read ("This file is a password-protected PDF, ...") in
  the tab, where SilentTab reads it like any page.

- A PDF does not download: Chromium opens it in its built-in viewer, which
  leaves the main frame an empty wrapper (`document.contentType` is
  `application/pdf`, the body has no text). So on each `did-finish-load` of a
  silent tab whose http(s) page reports `application/pdf`, the hook calls
  `webContents.downloadURL` on that address once (the tab's session, so its
  cookies), and the download is diverted to text as above. The rendered
  `data:` page reports `text/html`, so there is no loop.

Other tabs behave as before (a user tab keeps showing PDFs in the viewer):

- [DataFileRender](../DataFileRender.md)`.isRenderableDataFile` decides. A data file
  is diverted to a temp file (no save dialog), read when done, deleted, rendered
  with `buildDataFileHtml`, and loaded into the originating tab as a base64 data
  URL. The tab's `_renderedSourceUrl` makes its next commit show the file URL.
  Failed downloads, closed tabs and unreadable temp files render nothing.
- Any other download is tracked by [DownloadManager](../DownloadManager.md) (the
  chrome's shelf). A regular user tab that exists only because a link opened the
  download (no committed page, or about:blank) is then closed, Chrome parity,
  unless it is the last visible user tab.

## Why

A silent tab sent to a workbook used to start a real download: the owner had to deal with a file the model could never read, and the read then waited.

Chromium hands tabular MIME types straight to the downloader, leaving the tab with
no DOM: the AI agent navigating to a CSV could not read it, and users got a save
prompt. The in-flight download is diverted rather than re-fetched, because
re-fetching could double-hit a one-shot or authenticated endpoint and loses POST
and redirect context.

## Saving a data file

`saveNextAsFile(entry)` ([SavePageAs](SavePageAs.md)): the tab's next download goes to the shelf even when it is a CSV.
