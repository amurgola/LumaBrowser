# MirrorScroll

`extensions/tab-share/mirror/frame/MirrorScroll.js`

Keeps a guest's copy and the host page scrolled to the same place. The copy
scrolls natively, so the guest's own scrolling is instant; it is reported to
the host as a scroll spot ([RelativePosition](../shared/RelativePosition.md)),
the host page scrolls to match, and every other guest's copy follows the host.

## Methods

- `new MirrorScroll({ view, position, send, now })`; `start()`.
- `follow(spot)`: scrolls the copy to where the host page is. Returns false,
  and does nothing, while the guest is the one scrolling.

## Timing

- The guest's scrolls are reported as `{ t:'el', k:'scroll', s }`, at most one
  report per scroller every `REPORT_MS` (80 ms).
- For `QUIET_MS` (600 ms) after the guest scrolls, the host's scrolls are not
  followed: they are echoes of the guest's own movement, and following them
  would pull the copy back.
- Scroll events within `SETTLE_MS` (150 ms) of following the host are that
  movement, not the guest's, and are not reported, so two guests never chase
  each other.
