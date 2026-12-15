# New tab page files

`ui/newtab/newtab.html`, `ui/newtab/newtab.css`, `ui/newtab/newtab.js`

Served at `luma://newtab/` by [NewTabPage](../../core/browser/newtab/NewTabPage.md). The HTML has a strict CSP (own
script and style, images from data/http/https) and carries the `res-*` bindings of the search form, the query box
and the tile list. It loads the shared `resonant.js` from `/llm-ui/` of its own host
([SharedUiRoute](../../core/browser/SharedUiRoute.md)) before the module entry. The CSS inlines the shell palette
(the page cannot reach the app's stylesheets) and follows the system light/dark preference. The script is the module
entry: it starts a [NewTabView](NewTabView.md) with `window.lumaNewTab`.
