# ZipSizeGuard

`core/shared/content/ZipSizeGuard.js`

Checks that an untrusted zip (an `.xlsx` from the web) unpacks to no more than a
byte cap before anything parses it. Used by [WorkbookText](WorkbookText.md).

## Methods

- `ZipSizeGuard.check(buffer, maxBytes)` resolves `{ ok: true, bytes }` (the
  total unpacked size) or `{ ok: false, problem: 'too-large' | 'corrupt',
  detail }`. Each entry's declared size is checked against what is left of the
  cap, then the entry is inflated with yauzl and its real bytes counted; the
  stream is destroyed as soon as the total passes the cap.

## Why

A workbook is attacker-supplied, and a zip bomb can declare small sizes while
inflating to gigabytes. Counting real inflated bytes (yauzl also rejects an entry
whose size differs from its header) bounds the XML the parser will be handed.
The check costs one extra inflate, which for a typical workbook is milliseconds.
