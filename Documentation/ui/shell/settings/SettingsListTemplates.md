# SettingsListTemplates

`ui/shell/settings/SettingsListTemplates.js`

The one row shape of the Settings lists, as ResonantJs templates built from [UiParts](../../../core/llm-server/ui/js/templates/UiParts.md). See [Building UI](../../BuildingUi.md). Register `SettingsListTemplates.TEMPLATES` in a Settings view's `templates`.

| Name | Entry | Drawn as |
|---|---|---|
| `settingsRecord` | `{ key, title, dim, metas: [meta], actions: [action] }` | a bordered `.gs-item-card.gs-item-row`: `.gs-item-main` title, the metas, the buttons; `dim` adds `is-revoked` (faded) |
| `settingsMeta` | `{ text, title }` | `.gs-item-meta`, `title` as its tooltip |
| `settingsAction` | `{ id, label, target, title, disabled }` | a `.luma-btn.gs-copy-btn`; a click calls the view's `action` handler with the entry |
| `settingsTableAction` | the same | a `.luma-btn.gs-action-btn`, for table rows (`.gs-ide-row`) |

The row's nested lists sit in `.gs-item-slot` holders (`display: contents` in `settings-content.css`), so their entries lay out as children of the row.

## Methods (static)

- `button({ label, labelProp, on, attrs, table })`: `UiParts.button` with the Settings class (`gs-copy-btn`, or `gs-action-btn` with `table`), which the modal's CSS draws like a secondary `.luma-btn`.
- `empty(text)`: the `.gs-list-empty` line for `res-empty`.
- `action(id, label, target, { title, disabled })`: an entry of a row's `actions`; `target` is the record the action is for (the `action` handler gets the entry, not the row).
- `meta(text, title)`: an entry of a row's `metas`.

## Mounting a list in index.html

The list box itself is the list, with `res-container` so its rows and empty line are drawn inside it: `<div class="gs-item-list" id="..." res="rows" res-use="settingsRecord" res-empty="noRows" res-container></div>`. The view is made without `markup` and mounted on an element that contains the list box (a list's own element has to be inside the host). A list whose host would have to be the list box itself (`#gsPeersList`) keeps a placeholder child instead: `<div class="gs-item-list" id="..."><div res="rows" res-use="..." res-empty="..."></div></div>`; its rows are appended after the hidden placeholder.
