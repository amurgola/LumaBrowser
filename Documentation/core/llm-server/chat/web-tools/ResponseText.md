# ResponseText

`core/llm-server/chat/web-tools/ResponseText.js`

Turns a SafeFetch response body into model-readable text. Used by
[PageReader](PageReader.md) and [LivePageFetch](../live-api/LivePageFetch.md).

## Methods (static)

- `isHtml(res)`: HTML by content type, or XML proper (`text/xml`,
  `application/xml`, a `+xml` subtype such as RSS; `XML_TYPE`); JSON,
  `text/plain` and CSV never;
  an untyped body is sniffed (first `SNIFF_CHARS`, 2,000) for `<html` or
  `<!doctype html`.
- `toText(res)`: HTML goes through `HtmlToMarkdown.convert` with
  `baseUrl: res.finalUrl`; anything else keeps its text with CRLF normalised
  and 3+ newlines collapsed.

## Why

The XML test once matched any type containing the letters, so an Excel
workbook (`application/vnd.openxmlformats-officedocument...`) was treated as a
page and sent to a browser tab, where it became a download.

APIs and plain text pass through untouched (a JSON endpoint wants its JSON).
The final URL (after redirects) is the base the converter resolves relative
links against, so they stay in the Markdown, where the model can follow them
and [BoilerplateTrimmer](BoilerplateTrimmer.md) can see menus.
