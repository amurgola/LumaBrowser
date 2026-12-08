# DelimitedText

`core/shared/content/DelimitedText.js`

Reads CSV or TSV text for [DocumentText](DocumentText.md): a one-line overview on
top of the data kept verbatim.

## Methods (static)

- `read(text, { kind, maxChars })` returns `{ ok: true, text, description,
  cutNote }`. The text starts `CSV data: 14,812 rows, 4 columns. Row 1: Country
  Name | Country Code | Year | Value`, then the rows (byte-order mark dropped,
  CRLF made LF). Past `maxChars` the rows are cut whole and `cutNote` says
  "Only rows 1-n of N are here".
- `splitRow(row, delimiter)`: one row's fields, honouring quotes and doubled
  quotes.

## Why

CSV is already model-readable text, so it stays verbatim (find and parts work on
it as written); the overview gives the size and the column names, which a later
part no longer shows. Rows are counted as lines: a quoted field spanning lines
is rare enough that the count may run slightly high.
