# BrowserDataSettings

`ui/shell/settings/BrowserDataSettings.js`

Start page, search engine, Luma On Demand, bookmarks-bar visibility (migrating the old localStorage value once) and force dark mode.

Two [ResonantView](../../../core/llm-server/ui/js/resonant/ResonantView.md)s made without markup, mounted by `load()`: over `#gsBrowsingPrefs` (the Browsing rows after Default browser: `newTabMode`, `startPage`, `engine` with `engines` as the select's `res-options` from `SearchEngineChoice.ENGINES`, `showBookmarksBar`, `darkMode`) and over `#gsLumaLivePrefs` (`onDemand`, `autoListen`). Both hosts are `.gs-view-host` boxes (`display: contents`), so the rows lay out as before. Every control is bound two-way and its `res-onchange` handler saves the value the binding wrote.

## Methods

- `load()`.
- `BrowserDataSettings.bookmarksBarPreference()`, `BrowserDataSettings.engineOptions()`.

## Globals

Reads `window.browserSettingsAPI`, `window.ipcBridge`, `localStorage`.

## New tabs open

The `gsNewTabMode` select (`core.newtab.getMode` / `setMode`). The URL new tabs open (`core.newtab.url`) feeds `tabActions.startPageUrl` and is re-read after the start page or the mode changes.

## Luma Live switches

`#gsOnDemand` (`on-demand:get-enabled` / `set-enabled`) shows or hides the tile; `#gsOnDemandAutoListen` (`on-demand:get-auto-listen` / `set-auto-listen`, default on) is "Listen when Luma Live opens". Main owns both settings; these are only the switches.
