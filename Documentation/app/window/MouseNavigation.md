# MouseNavigation

`app/window/MouseNavigation.js`

The mouse's back and forward buttons over a window's browser chrome (tab strip,
toolbar, title bar), and the macOS three-finger swipe. Both step the history of
the window's active tab through `TabViewManager.chromeNavigation`, the path of
the toolbar buttons.

Attached to every window tabs live in: [MainWindow](MainWindow.md) and
[TabWindows](TabWindows.md) (tabs dragged out, private windows).

## Methods

- `MouseNavigation.attach(win, { getTabs, platform })`: listens on the window.
  `getTabs()` returns the [TabViewManager](../../core/browser/TabViewManager.md).

## Which route handles a press

One press can be reported several ways, and must be one step.

| Pressed over | Handled by |
|---|---|
| a page | Chromium (`WebContentsImpl::HandleMouseEvent`), on every platform, on release, unless the page prevents `mouseup`. Nothing to do here |
| the tab strip or toolbar | `before-mouse-event` (`mouseUp`) of the chrome's own document |
| the title bar's drag area | `app-command` (no document hears of the press) |
| macOS trackpad | `swipe`: left goes back, right goes forward, as in Chrome |

- Windows sends `app-command` only for the drag area (and a keyboard's Back and
  Forward keys), so it steps at once.
- Linux sends `app-command` for every press, over a page too, just before the
  document under the pointer hears of it. There the command waits `ARRIVAL_MS`
  and steps only if no document of the window (chrome, tab pages, popups) got the
  press. A plain `app-command` handler would go back two pages.
- The pointer's position cannot decide it: on native Wayland
  `screen.getCursorScreenPoint()` stays at 0,0.

Nothing happens when the tab has nowhere to go, or while its page is hidden
behind a dialog of the chrome.
