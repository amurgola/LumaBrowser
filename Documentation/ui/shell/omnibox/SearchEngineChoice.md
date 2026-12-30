# SearchEngineChoice

`ui/shell/omnibox/SearchEngineChoice.js`

The search engine omnibox queries go to. Main's [SearchEngines](../../../core/browser/SearchEngines.md) knows the engines, built in and added by the user; [BrowserDataSettings](../settings/BrowserDataSettings.md) hands the list over at startup and after each change. Until then, and for an unknown id, it is DuckDuckGo (`FALLBACK`).

## Methods

- `DEFAULT`, `FALLBACK` (static).
- `use(engines, id)`, `engines`, `isKnown(id)`, `select(id)`, `name()`, `searchUrl(query)`, `placeholder()`, `id`.

## Globals

None.
