# NavButtons

`ui/shell/nav/NavButtons.js`

Back, forward and reload. Back/forward step once on click; a 450 ms hold or right-click opens the session history flyout. Reload turns into Stop while the active tab loads (`RELOAD` / `STOP`: mode, glyph, title, label). Each button is a [BoundElement](../app/BoundElement.md): `enabled` on back and forward, `mode`, `glyph`, `title` and `label` on reload (`data-mode`, `is-stop`), bound in index.html.

## Methods

- `install()`, `setHistoryState(state)`, `updateReloadButton()`.

## Globals

Reads `window.tabAPI`.
