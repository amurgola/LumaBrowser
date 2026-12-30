# ModelPickerCursor

`core/llm-server/ui/js/chat/composer/ModelPickerCursor.js`

The filter box and the highlighted row of the open [ModelPicker](ModelPicker.md): it draws the rows the typed filter
keeps and moves the highlight by key or pointer, by the rules of the shared dropdown
([SelectMenuRows](../../select/SelectMenuRows.md)). What a pick does is the picker's.

## Methods

- `new ModelPickerCursor({ pop, view, readRows })`: the picker's element, its view (`rows`, `filterShown`, `activeId`)
  and a function returning all its rows as they stand now.
- `start()`: the first drawing, with the highlight on the model in use. Returns the cursor.
- `filtering`: whether there is a filter box. `activeRef`: the highlighted model's or profile's ref, or `''`.
- `focus()`: into the filter box, or the list without one.
- `redraw()`: the rows changed (context sizes, detected settings); the filter and the highlight stay.
- `filter(query)`: draws what matches and highlights the first match; an empty query goes back to the model in use.
- `move(intent)`: a `move`, `edge` or `type` of `SelectMenuKeys.intent`; scrolls the row into view.
- `point(key)`: the pointer is on that row.

A move writes only the two rows that change.
