# PaletteTemplates

`core/palette/ui/js/PaletteTemplates.js`

The search palette's ResonantJs templates and the entries they are drawn from (see
[BuildingUi](../../../../ui/BuildingUi.md)). The results list of [PaletteApp](PaletteApp.md) and the "Places it
looked at" list of [DigView](DigView.md) both draw rows from these.

## Templates

Registered by PaletteApp's view; a list draws them with `res-use="paletteEntry" res-use-by="type"`.

| Template | Entry | What it draws |
|---|---|---|
| `paletteEntry` | `type: 'row'` | `.pal-row`: kind icon (`<use>` of a symbol in palette.html's sprite), the title and subtitle with matched ranges as `<mark>`, and at the right edge the shortcut keycaps, the setting's current value or the tag |
| `paletteEntry:label` | `type: 'label'` | a group label |
| `paletteEntry:empty` | `type: 'empty'` | the empty line ("Type to search ..." or "Nothing matches ...") |
| `paletteEntry:dig` | `type: 'dig'` | the "Dig deeper: ask about <query>" row with its Tab keycap |
| `paletteKey` | a string | one `<kbd>` |
| `answerPart`, `answerPart:cite` | `{ type: 'text' | 'cite', text, tag, label }` | a run of answer text, or the small "open" arrow a `[S1]` / `[C2]` tag became |

A row calls the view's `choose` handler on click and `hover` on mouse move with its entry; a cite calls `cite`.

## Methods

- `PaletteTemplates.entries(groups, { query, canDig })`: labels, rows numbered across groups (`index`,
  `rowId: 'pal-row-<n>'`), the empty line when there are none, and the dig label and row last when `canDig`. Every
  entry has a unique `key`, so a new search keeps the rows of results that are still there.
- `PaletteTemplates.row(result, { index, rowId, key, source })`: one row; `result` is the palette result it opens,
  `source` marks a place the dig answer drew on.
- `PaletteTemplates.marked(text, marks)`: the text escaped, with `[start, end)` ranges in `<mark>`; bad or
  overlapping ranges are skipped. A row carries this as `titleHtml` / `subtitleHtml`, written with `res-html`.
- `PaletteTemplates.icon(result)`: the sprite symbol of a result's kind (`#pal-icon-<kind>`; settings pages and
  setup are `page`, image and video artifacts `image`).
