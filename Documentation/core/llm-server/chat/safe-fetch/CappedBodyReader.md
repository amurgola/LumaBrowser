# CappedBodyReader

`core/llm-server/chat/safe-fetch/CappedBodyReader.js`

Reads one HTTP response body up to a byte cap for [SafeFetch](../SafeFetch.md).

## Methods

- `CappedBodyReader.read(res, { url, maxBytes, raw? })` resolves
  `{ ok: true, status, finalUrl: url, contentType, body, truncated }` (plus
  `bytes`, the undecoded Buffer, when `raw`) or
  `{ ok: false, error: 'Read error: <reason>' }`. Past `maxBytes` it keeps
  exactly `maxBytes`, sets `truncated`, and destroys the response so the
  download stops. The body is decoded with
  [ResponseCharset](ResponseCharset.md)`.encodingFor(content-type)`.

## Why

`raw` is opt-in so every existing caller's result keeps its exact shape;
[PageReader](../web-tools/PageReader.md) asks for it because a PDF or workbook
is not text.

A destroyed stream emits `close` but not `end`, so `close` also finishes the
read when something was collected.
