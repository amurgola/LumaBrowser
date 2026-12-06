# OverlayView

`core/browser/ui/overlay/OverlayView.js`

## Methods

- `new OverlayView(root, api, win)`, `attach()`.
- `render({ html })`: sets `#root`'s HTML (built by the shell renderer), applies
  [FaviconFallback](FaviconFallback.md), measures after two animation frames.
  The same markup again is not applied while the content holds an `input`:
  the shell re-sends a layer on every resize and state push, and replacing
  the markup would empty the box the user is typing in.
- `measure()`: body height (or `#root` scrollHeight) to `api.measure`.
- `setActive({ activeIndex })`: `bd-active` on the matching `[data-bd-index]`.
