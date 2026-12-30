# CustomSearchEngines

`core/browser-data/CustomSearchEngines.js`

The search engines the user adds in Settings: checks a name and a search address and adds, changes or removes the
entry that [SearchEngines](../browser/SearchEngines.md) reads. It is the only writer of `SearchEngines.CUSTOM_KEY`;
the built-in engines are never touched.

## Methods

- `new CustomSearchEngines(db)`; `db` is `{ get(key, fallback), set(key, value) }`.
- `save({ id?, name, url })`: adds an engine, or changes the one with that id. Returns `{ success: true, engine }`
  or `{ success: false, errors: { name?, url? } }`, each reason worded for its field (`ERRORS`). A new engine gets an
  id `custom-<uuid>`; `home` is the address's origin.
- `remove(id)`: `{ success: true }`. The chosen engine's id may stay in the settings: `SearchEngines` answers an id it
  no longer knows with the default engine.

## What is refused

- A name that is empty, or that another engine (built in or added) has, whatever its case.
- An address that is not a complete `http://` or `https://` one, that has no `%s`, more than one, or one in the site
  name.
- An id that is not one of the user's engines.

Reached through [BrowserDataIpcHandlers](BrowserDataIpcHandlers.md) from
[SearchEngineList](../../ui/shell/settings/SearchEngineList.md).
