# ClearOnExitChoices

`ui/shell/settings/general/ClearOnExitChoices.js`

Settings > Privacy & permissions > Browsing data > Clear when LumaBrowser closes (`#gsClearOnExit`, a `<details>` row
under Clear browsing data): one tick per kind (history, cookies and site data, cache, downloads list), all off by
default. Each change saves the whole choice through `core.browsingData.setClearOnExit`
([SettingToggle](SettingToggle.md): the Saved note beside the tick, or the old value back with the error). The row's
help line says what a quit clears. The note under the cookies tick says what happens to persisted tabs. The clearing is
[ClearOnExit](../../../../core/browser-data/ClearOnExit.md)'s.

A [ResonantView](../../../../core/llm-server/ui/js/resonant/ResonantView.md) made without markup over `index.html`.

## Methods

- `new ClearOnExitChoices({ feedback })`, `install()`, `load()`, `selection()`.
- Statics: `summary(selection)`, `ANCHOR`, `KINDS`.
