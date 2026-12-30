# ReplyTableReader

`core/llm-server/ui/js/chat/tables/ReplyTableReader.js`

Reads a reply's `<table>` element as what a grid shows.

## Methods

- `ReplyTableReader.gridable(node)`: true for a `<table>` with a header row
  that holds no image, video or nested table and is not inside a chat widget
  (the chart's "Show data" table). An image sizes its own row, which a grid row
  does not allow, so such a table stays a table.
- `ReplyTableReader.read(table)`: `{ columns: [{ html, text, align }], rows:
  [[{ html, text }]] }`. `html` is the cell's inner HTML as the markdown
  renderer wrote it (escaped first, so safe to draw), `text` its trimmed text,
  `align` the header cell's `align` attribute (`''`, `right` or `center`).
  Every row has one cell per column: a short row is padded with empty cells
  and cells past the last column are dropped.

## Globals

None.
