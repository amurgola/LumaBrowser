# ReadmeList

`core/llm-server/ui/js/models/ReadmeList.js`

Reads one Markdown list out of a model card's lines for [ReadmeBlocks](ReadmeBlocks.md): which lines belong to which item. It gathers only and renders nothing.

## Methods

- `ReadmeList.read(lines, start)` returns `{ ordered, number, items, next }`: the item bodies as dedented Markdown, the first number, and the index of the line after the list.
- `ReadmeList.ITEM` matches an item's first line.
- Two extra spaces nest a line, also under `1. `. An unindented line belongs to an item only as wrapped text right below it.

## Globals

None.
