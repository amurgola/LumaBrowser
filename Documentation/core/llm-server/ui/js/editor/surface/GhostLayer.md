# GhostLayer

`core/llm-server/ui/js/editor/surface/GhostLayer.js`

The mirror behind an editor's text field that shows a suggestion as faint text at the cursor. It repeats the text, transparent and laid out with the same rules (one grid cell, same font, padding, wrapping and scrollbar gutter in `core/llm-server/ui/css/text-editor.css`), so the suggestion lands where the next character would. [FieldSurface](FieldSurface.md) builds it and answers a feature's `showGhost` and `hideGhost` with it. Its spans are the ResonantJs variables `textBefore`, `ghostText`, `textAfter`.

The textarea draws the text after the cursor on top of the mirror, so a suggestion that wrapped used to be drawn over the next paragraph. Where text follows below the cursor, the faint text is cut to the whole words that fit in the room there is (the rest of the cursor's line, and any blank lines right under it) and ends in `...`; when not even the first word fits, nothing shows. Accepting always brings the whole suggestion. The fit is measured on the mirror's own spans (`getClientRects`), which are written directly for it because ResonantJs draws on its next flush.

## Methods

- `GhostLayer.MARKUP`: the mirror's markup.
- `constructor(resonant, mirror, input)`: the editor's scoped ResonantJs instance, the `.pe-mirror` element and the field.
- `show(text, cursor, suggestion)` -> whether any of it shows; `hide()`, `isShown()`.
- `suggestionAt(cursor)`: the whole suggestion (also when the faint text was cut) while it still sits at that cursor, else `''`.
- `syncScroll()`: the mirror follows the textarea's scroll.
