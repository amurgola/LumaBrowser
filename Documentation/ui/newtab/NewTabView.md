# NewTabView

`ui/newtab/NewTabView.js`

The new tab page as a [ResonantView](../../core/llm-server/ui/js/resonant/ResonantView.md) over its own markup
([newtab.html](newtab.md)), mounted on the body. It reads `window.lumaNewTab`:

- the search placeholder is worded for the engine ("Search DuckDuckGo"), "Search the web" without one;
- the most visited sites are tiles drawn from the `ntSite` template (favicon, or the first letter when there is none
  or the icon fails to load; the host name; an x that hides the site);
- a search goes to the engine's results address from main.

## View variables

`query` (two-way), `placeholder`, `sites` (`[{ key, url, tooltip, icon, showIcon, letter, name, removeLabel }]`).

## Methods

- `new NewTabView(window, document)`, `start()`, `settled()`.
- `NewTabView.TILE`, `NewTabView.PLACEHOLDER`.
