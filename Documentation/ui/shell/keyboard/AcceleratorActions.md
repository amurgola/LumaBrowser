# AcceleratorActions

`ui/shell/keyboard/AcceleratorActions.js`

Performs a shortcut action. For page-focused input (fromPage) main already did reload, back, forward, stop, print, zoom and devtools, so those only mirror state (zoom re-syncs).

## Methods

- `new AcceleratorActions(deps)`.
- `handle(action, tabId, { fromPage })`.
- `AcceleratorActions.cycle(ids, activeId, dir)`.

## Shortcuts pressed in a page

The page view holds the keyboard until main hands it to the chrome, so a box the chrome focuses would show a
caret and get no keys. For the actions in `AcceleratorActions.OPENS_IN_CHROME` (`bookmark`, `history`,
`bookmarks`, `clear-data`) that arrive with `fromPage`, `handle` first calls
[KeyboardHolder](KeyboardHolder.md)`.toChrome()`. The
address bar (`focus-url`) and the find bar (`find`) take the keyboard themselves, whoever opens them.

## Globals

Reads `window.tabAPI`.
