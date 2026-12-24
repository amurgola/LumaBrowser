# PageChrome

`ide/webview/ui/PageChrome.js`

Writes what follows the session state into the page view: the header (`agentName`, `metaText`, `connClass`, the
`logoIcon`), `streaming` and `connected` for the send/stop buttons, the composer's placeholder and hint, and the hero.

## Methods

- `PageChrome.initialState()`; `new PageChrome(view, page)`; `paint()`.
- `PageChrome.placeholder(state)`, `PageChrome.connClass(state)`, `PageChrome.metaText(state)`.

## Model moved out (2026-12-24)

`metaText` is the folder name only while ready; the model beside it is [ModelMenu](ModelMenu.md)'s button, painted
from `paint()`.
