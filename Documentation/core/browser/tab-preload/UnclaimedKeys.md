# UnclaimedKeys

`core/browser/tab-preload/UnclaimedKeys.js`

Tells main when the page left one of the page shortcuts alone (Ctrl+U, Ctrl+S, Ctrl+Shift+C; Cmd on macOS). See
[PageFirstKeys](../tab-view/PageFirstKeys.md) for the whole flow.

## Methods

- `new UnclaimedKeys(ipcRenderer, window).install()`.
- `onKeydown(event)`: trusted events only. Listens in the capture phase and looks at `defaultPrevented` in a timeout,
  after the page's own handlers, even one that stopped the event. Ctrl+U in an editable area underlines, so it is
  the page's.
