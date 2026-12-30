# TableGrid

`core/llm-server/ui/js/chat/tables/TableGrid.js`

One reply table drawn as an OpenGridJs grid ([opengrid.js](../../../opengrid.md))
in its `lumabrowser` theme.

## What the grid is set up as

- `columnSizing: 'content'`: each column is as wide as its text needs; when they
  do not all fit, the widest columns wrap first, and a table with more columns
  than fit scrolls sideways with its header.
- `dynamicRowHeight` and `autoHeight`: a row is as tall as its text, the grid as
  tall as its rows up to `MAX_HEIGHT` (420 px); past that a strip under the rows
  counts the rows below ("16 more rows") and scrolls to the end on a click.
- A column the table's rule line aligned right or center is aligned the same.
- The row menu (right click) has "Copy row" and "Copy table": tab-separated text
  from [TableText](TableText.md) through `Clipboard`.

## Text and HTML

A grid record holds each cell's text (`c0`, `c1`, ... under an id `r<row>`), so
the grid's filter list, its width and height measuring and its sort work on what
the reader sees. The cell's HTML (bold, code, links, already sanitised by the
markdown renderer) is what the column's formatter draws.

Sorting follows the chat's rule ([TableSort](../turns/TableSort.md)`.number`): a
column whose filled cells are all numbers (`$1,200`, `12%`) sorts as numbers
with empty cells last; any other column sorts as text, ignoring case.

## Methods

- `new TableGrid(host, table, OpenGrid)`: `host` is on the page already; `table`
  is what [ReplyTableReader](ReplyTableReader.md)`.read` returned.
- `update(table)`: the same table read again. A row the grid has not seen is
  appended; a row with a changed cell is redrawn in place (the whole row, since
  a cell's HTML can change under the same text, such as a link whose address
  has just arrived); fewer rows than before (a rollback) replace the grid's
  data. Returns false, changing nothing, when the columns are not this grid's.
- `restoreScroll()`: puts the rows area's scroll back after the host was moved
  in the page (a move resets it).

## Globals

None.
