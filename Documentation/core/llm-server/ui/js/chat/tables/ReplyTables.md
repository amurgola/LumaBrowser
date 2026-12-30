# ReplyTables

`core/llm-server/ui/js/chat/tables/ReplyTables.js`

Draws the tables of chat replies as grids. The markdown renderer still writes a
plain `<table>` (so every other surface keeps showing one); in the chat thread
this component swaps each table for a [TableGrid](TableGrid.md). The chat thread
is the LLM tab's and the Network Sharing web app's (and so the Android app's):
both pages load the grid.

## How a table becomes a grid

- A MutationObserver on the thread scroller sees every table that comes in
  under `.cm-asst-body`. [ReplyTableReader](ReplyTableReader.md)`.gridable`
  decides whether a grid can hold it; a table with an image, and the chart
  widget's "Show data" table, stay tables (and keep
  [TableSort](../turns/TableSort.md)).
- A table in the streaming turn, or within 600 px of the visible part of the
  thread, is drawn in the observer's own task, so it never shows as a plain
  table first. Any other table waits for an IntersectionObserver to say it is
  near, so opening a long conversation does not build every grid at once. A
  waiting table that leaves the thread (another conversation was opened) is no
  longer waited for.
- The table gives its place to a `div.cm-table-grid` that the grid draws itself
  in. If the grid cannot be made the table gets its place back, is logged, and
  is not tried again.

## While the reply streams

The live answer is rewritten on every flush by
[HtmlPatcher](../../dom/HtmlPatcher.md). The grid's host is registered as an
island there: on each flush the patcher hands it the fresh `<table>`, the grid
takes the rows that are new or changed, and the host stays in place. A table
whose columns changed, or that stopped being a table a grid can hold, is
refused: the patcher puts the fresh table in and a new grid is made.

## At the end of the stream

`carry(liveBody, body)` is called by
[StreamView](../stream/StreamView.md)`.settle` with the streaming turn's body
(off the page by then) and the settled body drawn in its place. Each grid is
moved onto the table it was showing, in order, so its rows keep their elements
and a sort, resized columns and (through `TableGrid.restoreScroll`) the scroll
position survive.

## Methods

- `install()`: starts watching the thread; [MainColumn](../main/MainColumn.md)
  calls it once the scroller exists. Does nothing on a page that did not load
  `opengrid.js` (the tables stay tables, and nothing is logged: a page that
  builds the chat has to load `opengrid.js`, `css/opengrid.css` and
  `css/table-grid.css` itself).
- `carry(liveBody, body)`.

## Globals

Reads the global `OpenGrid` class declared by the vendored
[opengrid.js](../../../opengrid.md) (a classic script's class is a global name,
not a property of `window`).
