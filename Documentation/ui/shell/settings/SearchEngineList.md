# SearchEngineList

`ui/shell/settings/SearchEngineList.js`

Settings > General > Browsing > Your search engines: the engines the user added beside the built-in ones, with add,
edit and remove. The default is picked in the Search engine select above it.

## Drawing

A [ResonantView](../../../core/llm-server/ui/js/resonant/ResonantView.md) made without markup over `#gsEngineSection`
in `index.html`, inside the Browsing view of [BrowserDataSettings](BrowserDataSettings.md) (`res-scope`). The form
(`#gsEngineEditor`) is bound two-way to `editor` (`EMPTY_EDITOR`: `open`, `id`, `name`, `url`, `nameError`,
`urlError`). The rows are [PasswordsTemplates](passwords/PasswordsTemplates.md) `vaultRow`s with the address as code;
Remove asks for a second click ([DeleteArming](passwords/DeleteArming.md)).

## Methods

- `mount()`.
- `show(engines)`: main's whole list; only those marked `custom` are drawn. BrowserDataSettings calls it at startup
  and after every change main announces, so the list does not reload itself after a save.

A refused save keeps the form open with each of main's reasons under its field
([CustomSearchEngines](../../../core/browser-data/CustomSearchEngines.md) does the checking).

## Globals

Calls `window.browserSettingsAPI.saveSearchEngine` and `removeSearchEngine`.
