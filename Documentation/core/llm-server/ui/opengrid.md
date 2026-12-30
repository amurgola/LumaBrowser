# opengrid.js and css/opengrid.css (vendor)

`core/llm-server/ui/opengrid.js`, `core/llm-server/ui/css/opengrid.css`

OpenGridJs, the owner's data grid, vendored byte for byte from the
`amurgola/OpenGridJs` checkout (`src/opengrid.js`, `src/opengrid.css`) at
version 2.0.0, commit `88af458` (2026-12-29: the reading-grid options and the
lean theme as the library's default look) plus the narrow-grid column fitting
of 2026-12-30, which is in that checkout's working tree and not committed there
yet. It is an
allowed exception to the house rules, like [resonant.js](resonant.md): not a
module, and it keeps its em-dashes because the owner's rule is "copy it
unchanged". Nothing here differs from upstream. A grid change is made in
OpenGridJs first, with its tests there, and arrives here by copying both files
again (`cmp` them afterwards).

The LLM tab and the Network Sharing web app (`webapp/public/index.html`, which the Android app shows) load it as a classic script after `resonant.js`, with `css/opengrid.css` and then `css/table-grid.css`. The script declares `class OpenGrid`, which is a global name every script and module can read but not a property of `window`.

## Who uses it

[TableGrid](js/chat/tables/TableGrid.md), for the tables of chat replies
([ReplyTables](js/chat/tables/ReplyTables.md)), in the LLM tab and in the web
app. On Demand, the share viewer (whose PDF and PNG export must show every row)
and the IDE webview do not load it and show plain tables.

## What the app relies on

- **An element as the container.** `new OpenGrid(element, rows, height, setup)`.
- **`theme: 'lumabrowser'`** (named in the setup, so the library's default
  theme does not matter here): the lean look (30 px rows, 12 px side padding,
  hairlines between rows, header buttons that float over the header, text that
  can be selected) in the app's colors. `css/table-grid.css` points every
  `--og-*` variable at the design token itself, so the grid follows the tokens
  and the light and dark themes; the colors inside `opengrid.css` are copies
  for pages without the tokens.
- **`columnSizing: 'content'`**: columns sized by the browser's own layout of
  their cells (bold, code and links measure as drawn), short columns kept on one
  line while the widest wrap, right-aligned columns kept tight when there is
  room to spare, and a refit when the grid's width changes.
- **A narrow grid scrolls instead of squeezing.** A column of text is not made
  narrower than three lines' worth of its width (150 px at most). When the
  columns cannot all have that (many columns, or a phone: a five-column table in
  the web app's 294 px), the rows scroll sideways with the header and each
  column is as wide as its text, up to 260 px and to the grid's own width.
- **`dynamicRowHeight` with drawn heights**: a drawn row is as tall as its
  cells really are.
- **`autoHeight`** with the "more rows" strip, `viewportRows()` and
  `scrollToEnd()`.
- **Rows keep their elements.** `appendData` adds the new row beside the drawn
  ones (when no sort or filter reorders them), `updateRecordData` changes one
  row in place and takes its height again, and a scroll draws only what came
  into view. A selection or a hover inside the grid survives a streaming flush.
- **`updateRecordData(record, { redraw: true })`** draws every cell of the
  record, not only the fields whose value changed.
- **`format(value, row)`**, **`sortValue(value, row)`** and **`align`** on a
  column; **`action(row, grid)`** on a row-menu option; `contextMenuTitle: ''`
  for a menu with no title.
- **The filter list shows text**, also for a value that is HTML.
