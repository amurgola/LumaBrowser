# LinkTargetBar

`ui/shell/nav/LinkTargetBar.js`

Where the link under the pointer leads, on the window's bottom rail (`#linkTarget` in `index.html`, between the
minimised modals and the theme button). Main sends it for the window's active tab
([LinkTargetRelay](../../../core/browser/tab-view/LinkTargetRelay.md), `tabAPI.onLinkTarget`).

- It is on the rail and not over the page, so it takes no click or hover from the page and never resizes it. The
  element always holds the rail's spare width, so an address coming and going moves nothing else.
- An address shows at once. It goes 120 ms after the pointer leaves, so crossing a row of links does not blink.
- [LinkAddress](LinkAddress.md) splits it. CSS cuts the rest of the address at its end first; a host too long for the
  rail loses its start, never its end.
- Hidden from screen readers (`aria-hidden`), which read the link itself.
- In full screen (F11, or a page's own) the rail is hidden, so no address shows.

## Methods

- `new LinkTargetBar({ doc?, api? })`: `api` is `window.tabAPI`. `install()`, `show(url)`.
- `LinkTargetBar.CLEAR_DELAY_MS`.

## Styles

`.link-target*` in `ui/shell/css/notification-dock.css`, on tokens only.
