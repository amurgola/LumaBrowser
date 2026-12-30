# SelectMenuRows

`core/llm-server/ui/js/select/SelectMenuRows.js`

The rows of the shared dropdown list, read from a native select: one per option, with a heading per option group.
Also what a typed filter keeps and where the keyboard cursor goes next. It draws nothing.

## A row

`{ key, kind, label, note, groupKey, groupLabel, index, disabled, selected, active }`

- `kind`: `'option'` or `'group'`. `index`: the option's place in `select.options` (`-1` on a heading).
- `label`: the option's `label` or text, as shown (trimmed, runs of white space as one). `note`: its `title`.
- `disabled`: the option's own, or its group's. Hidden options and groups (`hidden`, `display: none`) are left out.

## Methods

- `fromSelect(select)`: the rows.
- `filter(rows, query)`: the rows a typed filter keeps, in their order. An option stays when every typed word is in
  its label or starts a word of its group's label ("anth" keeps the Anthropic group; "op" does not keep it for the
  letters inside its name). A heading stays when one of its options does. Case and accents do not matter.
- `optionCount(rows)`, `wantsFilter(rows)` (`FILTER_FROM`, 8 options).
- `startIndex(rows)`: the selected option, or the first that can be picked.
- `step(rows, from, delta)`, `edge(rows, 'first' | 'last')`: the cursor's next place; headings and disabled options
  are stepped over and the cursor stops at the ends. `-1` when nothing can be picked.
- `startingWith(rows, text, from)`: type-ahead, looking after `from` first and then from the top.
