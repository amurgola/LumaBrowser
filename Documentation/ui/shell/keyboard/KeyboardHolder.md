# KeyboardHolder

`ui/shell/keyboard/KeyboardHolder.js`

Asks main to move the keyboard between the window's chrome and its page.

One view of a window has the keyboard: the chrome or a page. When a page has it, a `focus()` on a box in the chrome
moves the caret and nothing else: the keys keep going to the page until main hands the keyboard over
([TabActivation](../../../core/browser/tab-view/TabActivation.md) `focusChrome`, `focusPage`). Chrome UI that opens
a box while a page may hold the keyboard calls `toChrome()` before focusing it.

## Methods

- `KeyboardHolder.toChrome()`: `tabAPI.focusChrome()`. Used by the address bar ([AddressBar](../omnibox/AddressBar.md)
  `focusAndSelect`), the find bar ([FindBar](../find/FindBar.md) on opening) and shortcuts pressed in a page that
  open a box in the chrome ([AcceleratorActions](AcceleratorActions.md)).
- `KeyboardHolder.toPage()`: `tabAPI.focusPage()`. Used when the user leaves the address bar or closes the find bar.

Both do nothing on a host without those calls.

## Globals

Reads `window.tabAPI.focusChrome`, `window.tabAPI.focusPage`.
