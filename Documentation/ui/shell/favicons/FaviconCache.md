# FaviconCache

`ui/shell/favicons/FaviconCache.js`

Favicons by hostname, learned from visited pages (never a third-party icon service), with letter badges as the fallback.

## Methods

- `remember(url, icon)`, `store(host, dataUrl)`, `urlFor(url)`, `prefetch(urls)`, `rowIcon(url, title)` (`{ iconSrc, letter }` for [FaviconTemplates](FaviconTemplates.md)), `markBroken(src)` (an icon that failed to load is never offered again), `isBroken(src)`. Overlay menus take `rowIcon` too (their rows are data).
- `FaviconCache.host(url)`, `FaviconCache.letter(url, title)`.

## Globals

Reads `window.browserDataAPI.getFavicons`.
