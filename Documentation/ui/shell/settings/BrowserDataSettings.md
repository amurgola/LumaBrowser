# BrowserDataSettings

`ui/shell/settings/BrowserDataSettings.js`

Start page, search engine, Luma On Demand and its wake word, bookmarks-bar visibility (migrating the old localStorage value once) and the dark theme.

Two [ResonantView](../../../core/llm-server/ui/js/resonant/ResonantView.md)s made without markup, mounted by `load()`: over `#gsBrowsingPrefs` (the Browsing rows after Default browser: `newTabMode`, `startPage`, `engine` with `engines` as the select's `res-options`, `showBookmarksBar`, `darkMode`) and over `#gsLumaLivePrefs` (`onDemand`, `autoListen`, `wakeWord`, `wakeHelp`). Both hosts are `.gs-view-host` boxes (`display: contents`), so the rows lay out as before. Every control is bound two-way and its `res-onchange` handler saves the value the binding wrote.

## Methods

- `load()`.
- `BrowserDataSettings.bookmarksBarPreference()`, `BrowserDataSettings.engineOptions(engines)`.

## Globals

Reads `window.browserSettingsAPI`, `window.ipcBridge`, `localStorage`.

## New tabs open

The `gsNewTabMode` select (`core.newtab.getMode` / `setMode`). The URL new tabs open (`core.newtab.url`) feeds `tabActions.startPageUrl` and is re-read after the start page or the mode changes.

## Search engine

The list (`listSearchEngines`) and the chosen id come from main and go to the select, the omnibox's
[SearchEngineChoice](../omnibox/SearchEngineChoice.md), the address bar's placeholder and the
[SearchEngineList](SearchEngineList.md) of the user's own engines. Main pushes `settings:search-engines-changed`
(`ENGINES_CHANGED`) to every window after a change, and all four are loaded again.

## Dark theme

`#gsDarkMode` ("Dark theme", `browserSettingsAPI.getDarkMode` / `setDarkMode`) is the app theme: off is the light
theme, and websites are told the same preference. The theme is also switched from the bottom rail
([ThemeToggle](../theme/ThemeToggle.md)), so after loading the switch follows the page's colour scheme
(`matchMedia` `change`) without saving again.

## Luma Live switches

`#gsOnDemand` (`on-demand:get-enabled` / `set-enabled`) shows or hides the tile; `#gsOnDemandAutoListen` (`on-demand:get-auto-listen` / `set-auto-listen`, default on) is "Listen when Luma Live opens". Main owns both settings; these are only the switches.

## Wake word

`#gsWakeWord` ("Wake on "Hey Luma"", off by default) goes through `wake-word:get-state` and `wake-word:set-enabled`,
which resolves once the model is there. Main also pushes `wake-word:state` (the download's progress, an error), and
the help line `#gsWakeWordHelp` follows it in the words of [WakeWordStatus](WakeWordStatus.md).

`#gsWakeAlwaysOn` ("Always on", off by default) sits in the nested row `#gsWakeAlwaysOnRow`, shown only while the
wake word is on. It saves through `wake-word:set-always-on` and shows the state's `alwaysOn`. Always on registers
the login launch, and switching either off can take it back, so after either save the page is told
`settings:login-launch-changed` (`LOGIN_LAUNCH_EVENT`), on which
[GeneralSettings](general/GeneralSettings.md) reads the Startup switches again.

## Ctrl+Tab order

`#gsRecentTabs` (`core.settings.getRecentTabSwitching` / `setRecentTabSwitching`, default off). Main reads it at each press.
