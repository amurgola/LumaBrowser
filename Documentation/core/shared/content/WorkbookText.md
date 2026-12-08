# WorkbookText

`core/shared/content/WorkbookText.js`

Reads an Excel workbook (`.xlsx`, `.xlsm` or legacy `.xls`) into text a model can
explore, for [DocumentText](DocumentText.md). Parsing is SheetJS (`xlsx` 0.20.3,
vendored, see below), loaded on first use.

## Methods

- `WorkbookText.read(bytes, { kind, maxChars, name? })` resolves
  `{ ok: true, text, description, cutNote }` or `{ ok: false, problem, detail }`
  (`too-large`, `corrupt`, `encrypted`). An `.xlsx` first passes
  [ZipSizeGuard](ZipSizeGuard.md) (`MAX_UNPACKED_BYTES`, 100 MB).
- `WorkbookText.cellText(cell)`: one SheetJS cell as table text.

## Output

1. An overview: `Excel workbook "<name>", N sheets:`, then per sheet its number,
   name, `(hidden)` when hidden, `R rows x C columns` (R from the sheet's full
   range, even past the row cap), what was left out, and its first two non-empty
   rows (each cut at 300 characters, often a title and the column names). Then
   how to navigate: each sheet is under `## Sheet <n>: <name>`, the first column
   is the row number and the column letters are Excel's.
2. Each sheet as a Markdown table: header `| row | A | B | ... |`, one line per
   non-empty row with its spreadsheet row number, `|` escaped and line breaks in
   a cell turned into spaces.

Cells: numbers in full without float noise (`0.1 + 0.2` is `0.3`), formulas as
their cached values, booleans `TRUE`/`FALSE`, errors as Excel shows them
(`#DIV/0!`), dates as ISO (`2024-01-15`, `2024-01-15 12:00`, or `18:00` for a
time of day alone), never Excel serials.

## Limits

- `MAX_ROWS_PER_SHEET` (10,000): SheetJS parses only these rows per sheet.
- `MAX_COLUMNS` (200) per row, so one stray far-right cell cannot widen every row.
- The text cap: sheets are laid out in order; a sheet that does not fit stops
  part way and every later sheet is left out (listed in the overview as "not
  included"). `cutNote` names each sheet that is not complete.

## Why

The overview comes first because a workbook's first part used to be the first
rows of sheet 1 with no sign that other sheets existed. Row numbers and column
letters let the model name a cell and keep its place in a later part, and the
overview's first rows carry the column names that a later part no longer shows.

## Dependency

SheetJS Community Edition 0.20.3 (Apache-2.0, pure JavaScript, no dependencies
of its own). The `xlsx` package on the npm registry is stuck at 0.18.5, which
has known advisories (prototype pollution, ReDoS) fixed only in 0.19.3 and
0.20.2; SheetJS publishes current releases on its own CDN and recommends
vendoring the tarball. It is vendored at `vendor/xlsx-0.20.3.tgz` and declared
as `"xlsx": "file:vendor/xlsx-0.20.3.tgz"` (npm 12 refuses remote tarball URLs
by default, local tarballs install as usual). `vendor/` is excluded from the
packaged app; the installed `node_modules/xlsx` is packed like any dependency.
One library covers both formats: `.xls` is a binary format that needs one
anyway, and SheetJS handles shared strings, shared formulas, the 1904 date
system and number-format dates that a small own reader would have to redo.
