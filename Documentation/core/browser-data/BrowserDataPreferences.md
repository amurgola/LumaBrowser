# BrowserDataPreferences

`core/browser-data/BrowserDataPreferences.js`

The start page, search engine and dark-mode preferences, stored in the settings db.

## Methods

- `new BrowserDataPreferences({ db, nativeTheme })`; `db` is `{ get(key, fallback), set(key, value) }`.
- `getStartPage()` / `setStartPage(url)`: key `startPageUrl`, default
  `https://duckduckgo.com`. The setter trims; a blank or missing url stores the
  default. Returns the stored value.
- `getSearchEngine()` / `setSearchEngine(id)`: an unknown id is stored as the
  default engine's id (via [SearchEngines](../browser/SearchEngines.md)).
- `listSearchEngines()`: copies of `SearchEngines.all(db)`, each with `custom`: whether the user added it.
- `searchUrl(query)`: the results URL on the current engine.
- `getDarkMode()` / `setDarkMode(enabled)`: key `darkMode`, default `true`. The
  setter stores a boolean and forces `nativeTheme.themeSource` to `dark` or `light`.
- `applyStoredDarkMode()`: applies the stored value; call after `app.whenReady()`.
- Constants: `DEFAULT_START_PAGE`, `DEFAULT_DARK_MODE`, `START_PAGE_KEY`, `DARK_MODE_KEY`.

## Why nativeTheme

`themeSource` is what every WebContents reports to its page as
`prefers-color-scheme`: the app's own documents (shell, overlay, LLM tab,
`luma:` pages, extension pages) and every tab. So this one preference is the
app theme: on is the dark theme, off the light one (`tokens.css` keys its light
values on the media query, see [DesignSystem](../../ui/DesignSystem.md), Themes),
and websites that support a color scheme follow the browser. A change reaches
every open document at once, with no message to the pages. It is only writable
once the app is ready; a write that throws is ignored and the stored value
applies on the next start.

It is set from Settings > General > Dark theme
([BrowserDataSettings](../../ui/shell/settings/BrowserDataSettings.md)) and from
the button at the right end of the bottom rail
([ThemeToggle](../../ui/shell/theme/ThemeToggle.md)).
