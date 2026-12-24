# Downloads

`ui/shell/downloads/Downloads.js`

Downloads in the chrome: the toolbar button (appears with this session's first download; earlier sessions' `restored` records alone keep it hidden), progress ring, the popup list and its Open / Folder / Cancel actions plus Clear (`{ action: 'clear' }`: drops finished rows and calls `tabAPI.clearDownloads`); finishes and failures are logged.

The whole list lives on the downloads page (`luma://downloads`, [downloads](../../downloads/downloads.md)). `openPage()` asks main for that tab (`tabAPI.openDownloadsPage`); the gear menu's Downloads, Ctrl+J and the popup's last row (`{ action: 'all' }`) call it. The popup itself is only reachable from the toolbar button, so it always has a button to open under: before the page existed, the gear menu opened the popup even while the button was hidden, and it landed in the window's top left corner.

While the popup is open, every change to the list (a progress event, a finish, a new download) redraws it where it
stands through `host.redraw` ([ChromeOverlayHost](../overlay/ChromeOverlayHost.md)); only opening it goes through
`showMenu()`, which closes whatever other popup is open first. Reopening it on every progress event hid the overlay
view and brought it back at a guessed height, so the popup flickered for as long as a download ran.

## The ring

The button holds an SVG ring (two circles in `index.html`, styled in `ui/shell/css/browser-data-downloads-button.css`):
a track and a fill whose drawn length is `--dl-pct`, starting at twelve o'clock with round ends. It is a vector, so it
is round and smooth at any size (the earlier one was a conic gradient cut by a radial mask: it followed the button's
box and its edges were not smoothed). `buttonLook` gives the button's class as `ringState`:

- `is-active`: something is in flight; the ring fades in and the fill runs up from empty, then eases to each new share.
- `is-active is-unsized`: nothing in flight can be drawn as a share yet (`DownloadText.measured`); a short arc turns.
- `is-done`: nothing is in flight and the download that ended last (`finishedAt`) finished; the ring closes, stays a
  moment, then opens out and fades.
- `''`: nothing is in flight and the last one was cancelled or failed (or none ended this session); the ring just
  fades.

With `prefers-reduced-motion` the ring shows the same states without the movement.

When entries leave the list in main (`tabAPI.onDownloadsChanged`: one removed on the downloads page, the finished ones cleared anywhere), the list is read again, the button is refreshed and an open popup is redrawn or, with nothing left, closed.

A finish or failure is announced once, when its live event arrives through `onEvent`. The list `install()` reads from main at load (earlier sessions' downloads, and this session's after a chrome reload or in a new window) is only listed, never announced, so old downloads do not pop up as notifications at every start.

## Methods

- `install()`, `onEvent(p)`, `openPage()`, `refreshButton()`, `toggleMenu()`, `showMenu()`, `handleAction(payload)`, `menuOpen`, `size`.
- `Downloads.supported()`, `Downloads.buttonLook(list)` -> `{ shown, active, ringState, ring, title }`: the toolbar button's look, drawn by a [BoundElement](../app/BoundElement.md) bound in index.html (`ringState` is the button's class, `ring` is the `--dl-pct` style).

## Globals

Reads `window.tabAPI` download methods, `window.chromeOverlayAPI`.
