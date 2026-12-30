# SearchEngines

`core/browser/SearchEngines.js`

The search engines offered by the omnibox and the page context menu, built in
or added by the user, and the one place that knows their query URLs.

## Methods

- `SearchEngines.ENGINES` is the engine table: `{ id, name, url, home }`, where
  `url` holds a `%s` placeholder for the query. Callers that hand it to the
  renderer should copy the entries.
- `SearchEngines.DEFAULT_ID` is `'duckduckgo'`.
- `SearchEngines.SETTINGS_KEY` is `'searchEngine'`, the settings db key that
  stores the chosen engine id.
- `SearchEngines.CUSTOM_KEY` is `'customSearchEngines'`, the settings db key
  with the user's own engines, entries of the same shape with `home` the
  address's origin. [CustomSearchEngines](../browser-data/CustomSearchEngines.md)
  checks and writes them.
- `SearchEngines.custom(db)` returns the user's engines, `SearchEngines.all(db)`
  the built-in ones followed by them.
- `SearchEngines.byId(id, db)` returns the engine, or the default engine for an
  unknown id (one the user removed included). Pass the settings db here and to
  `urlFor`: without it only the built-in engines are known.
- `SearchEngines.urlFor(id, query, db)` returns the results URL for the trimmed,
  URI-encoded query on that engine (default engine when unknown).
- `SearchEngines.currentId(db)` reads the configured id from a settings db
  (`{ get(key, fallback) }`) and returns a valid engine id. A missing db, a db
  without `get`, or a throwing db all yield the default.

## Why one table

The new tab page, the page context menu and the desktop integration's search
resolve through `urlFor`. The address bar needs the URL without a round trip, so
[SearchEngineChoice](../../ui/shell/omnibox/SearchEngineChoice.md) is given the
list of engines from here. So there is one place that knows the query URLs.
