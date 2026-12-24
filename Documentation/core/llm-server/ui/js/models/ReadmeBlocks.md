# ReadmeBlocks

`core/llm-server/ui/js/models/ReadmeBlocks.js`

The block pass of the README renderer: vaulted block lines, GFM tables (column alignment as `ms-cell-center` / `ms-cell-right`, short rows filled up), headings (`#` and underlined), horizontal rules, block quotes with `[!NOTE]` callouts, lists through [ReadmeList](ReadmeList.md) (nested, task boxes, a `start` number), and paragraphs with hard line breaks.

## Methods

- `new ReadmeBlocks(inline).render(source)` returns the joined block HTML (tokens still in place).
- `renderCompact(source)`: the same for a list item, quote or `<details>` body; a single paragraph loses its `<p>`.
- Quotes and lists nest up to `MAX_DEPTH` (8); deeper text is shown as a paragraph.

## Globals

None.
