# ToolGroupsView

`ui/shell/settings/ToolGroupsView.js`

The shared tool allow-list (group checkbox with indeterminate state, on/total count shown as plain text (`.luma-badge.gs-tool-count`, drawn without a pill), Customize per-tool list, locked tools). Markup uses the `.gs-tool-group*` and `.gs-tool-list` classes from settings-content.css, no inline styles.

Each container gets one [ResonantView](../../../core/llm-server/ui/js/resonant/ResonantView.md) on its first `render` (kept in a WeakMap): a `groups` list drawn from the `toolGroup` template (its tools a nested `toolItem` list, shown while the group is open) with a plain `luma-empty` line while empty. Rows are view models (`_row`): count words, `all`, `partial`, `allLocked`, `open`, the tools with `on` and `locked`. The group and tool boxes are bound two-way, so their handlers read the new value from the row; a later `render` gives the list new rows by group id and the cards keep their elements. The Customize button is `SettingsListTemplates.button` (`gs-copy-btn btn-sm`).

The group box's indeterminate state is bound with `res-attr="{ indeterminate: partial }"`, which writes the property.

## Methods

- `ToolGroupsView.render(container, groups, onSet, opts)`: `opts` `{ expanded, onChange, emptyText }`; `onSet` is changed in place.
- `ToolGroupsView.countText(groups, onSet)`: the words for a list's fold summary ("All 12 on", "9 of 12 on", "All off", "None available").

## Globals

None.
