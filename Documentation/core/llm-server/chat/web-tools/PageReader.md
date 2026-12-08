# PageReader

`core/llm-server/chat/web-tools/PageReader.js`

Gets one URL's readable text: a web page, or a PDF, Excel workbook or CSV/TSV
file read from its bytes. Used by [WebLookup](../WebLookup.md) and the
game-mode [FetchGamedevDocTool](../../../../extensions/game-mode/tools/assets/FetchGamedevDocTool.md).

## Methods

- `PageReader.read(url, { timeoutMs?, tabRender?, fetcher?, onProgress? })` resolves
  `{ success: true, document }` or `{ success: false, error }`.
  `onProgress(message)` hears `Fetching <host>…`, `Reading the PDF from
  <host>…` (or Excel workbook, CSV file) and `Rendering <host> in a browser
  tab…` (`PageReader.hostOf(url)`: the host alone, never a long address); a
  listener that throws is ignored.
  `document`: `{ requestedUrl, url, text, viaBrowser, status?, rawCut,
  trimmedBlocks, fetchedAt, file? }`. A page's `text` is already through
  [BoilerplateTrimmer](BoilerplateTrimmer.md); a document's is the
  [DocumentText](../../../shared/content/DocumentText.md) result untrimmed, and
  `file` is `{ description, cutNote }` (for example `PDF document, 43 pages`).
- `PageReader.fileNameOf(url)`: the decoded last path segment, for a workbook's
  overview.
- Statics: `HEADLESS_TIMEOUT_WITH_TAB_MS` (10 s), `RAW_BYTE_LIMIT` (3 MB, the
  page cap), `DOWNLOAD_BYTE_LIMIT` (`DocumentText.MAX_BYTES`, 32 MB),
  `MIN_RENDERED_CHARS` (120), `DOCUMENT_NEXT_STEP`.

## Flow

1. Headless SafeFetch with `raw: true` and the 32 MB download cap; with a tab
   standing by and no timeout given, a 10 s timeout (an idle timeout, so a large
   file that keeps arriving is not cut). A fetcher without `bytes` (a test
   double) has its body used as the bytes.
2. A successful response is classified by
   [DocumentKind](../../../shared/content/DocumentKind.md) from its bytes,
   content type and final URL. A document is read with DocumentText and is the
   result, or a failure ("<url> is a password-protected PDF, ..." plus
   `DOCUMENT_NEXT_STEP`); any other binary body fails as "is a binary file
   (<type>)". Neither ever goes to the tab, where it would only become a
   download. A page body past 3 MB is cut back to 3 MB (decoded with its
   charset) and marked truncated.
3. With a tab: an HTML response, or a failure
   [PageClassifier](PageClassifier.md)`.tabMightSucceed` allows, is rendered.
   More than 120 characters that are not a wall is the document.
4. Otherwise, in order: transport error ("Could not reach ...", plus
   `SEARCH_INSTEAD`), 404/410 ("does not exist", plus `SEARCH_INSTEAD`), other
   4xx/5xx ("was refused", plus `OTHER_SOURCE`), no readable text, a wall page.
   With a tab tried, refusals and walls add "a browser tab was turned away too".
5. Otherwise the headless text, with the final URL and whether the download was cut.

## Why

Headless is right for JSON, APIs and static pages; a script shell or a bot
block needs a real browser. A 404 never goes to the tab: dressing a missing
page up as success rewards URL guessing. Pages are now read whole and split
into parts later, so the raw cap no longer scales with a text budget: 3 MB
holds nearly any article's HTML while bounding memory. Static pages answer in a
few seconds, so with a tab as backup a slow headless attempt is cut at 10 s.

Documents need their raw bytes (a PDF decoded as text came back as "unreadable
binary") and are often larger than 3 MB, so the one fetch uses the document cap
and a page is cut back afterwards. A workbook used to reach the tab because its
content type (`...openxmlformats...`) passed for XML in
[ResponseText](ResponseText.md)`.isHtml`; the tab then made it a real download
for the user. When the headless fetch is refused (403, a bot wall) a document
URL still goes to the tab, where
[DataFileDownloadHook](../../../browser/tab-view/DataFileDownloadHook.md) turns
the download into its text.
