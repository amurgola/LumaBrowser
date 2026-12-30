# TableText

`core/llm-server/ui/js/chat/tables/TableText.js`

A reply table as text for the clipboard: one line per row, cells separated by
tabs. That pastes into a spreadsheet as cells.

## Methods

- `TableText.table(table)`: the header line, then every row (`table` as read by
  [ReplyTableReader](ReplyTableReader.md)).
- `TableText.line(cells)`: one row. A tab or a line break inside a cell becomes
  a space, so it cannot split the cell.

## Globals

None.
