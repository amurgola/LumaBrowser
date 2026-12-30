# ModelPickerOptions

`core/llm-server/ui/js/chat/composer/ModelPickerOptions.js`

What can be picked in the model picker's rows (every model and every profile, in the order they are drawn) as the option
rows [SelectMenuRows](../../select/SelectMenuRows.md) reads, so the picker filters and steps like every other list.
Static methods, no DOM.

## Methods

- `wantsFilter(rows)`: from eight models up (`SelectMenuRows.FILTER_FROM`); profiles do not count.
- `of(rows)`: `[{ key, ref, kind: 'option', label, groupLabel, selected, disabled }]`. `label` holds everything a row can
  be found by (name, quant, size; a profile's name before its model's), `groupLabel` the headings over it (provider or
  computer, family, size).
- `filter(rows, query)`: `{ rows, firstKey }`. A model stays when it or one of its profiles matches, a heading while a
  model under it does; `firstKey` is the first option that itself matches.
- `marked(rows, activeKey)`: the rows as drawn, every option with its element id (`optionId`) and `active`.
- `ids(rows)`: key to element id.
