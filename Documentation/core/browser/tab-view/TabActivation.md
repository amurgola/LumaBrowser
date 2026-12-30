# TabActivation

`core/browser/tab-view/TabActivation.js`

Makes a tab the visible, focused one in its window, walks a window's strip for tab cycling, and moves the
keyboard between a window's chrome and its page.

## Methods

- `new TabActivation({ hosts, registry, channel, layout, emitter })`.
- `switchTo(tabId)` -> `{ success }`; refuses unknown and silent tabs. Steps: a
  hidden persisted tab is un-hidden (unmuted, normal priority) and broadcast first
  so the renderer rebuilds its strip element; the window's previous view is hidden; the new
  view is shown (stamping its `lastActivatedAt`), raised in its window (removed and re-added so
  it paints last), laid out and given keyboard focus; then `windowTabSwitched(windowId, id)`
  is emitted (plus `tabSwitched(id)` for the main window), `tab:switched` sent to the
  tab's window and the state broadcast.
- `cycle(delta, hostId = 0)`: the window's strip tab `delta` places from its active one, wrapping.
- `selectByIndex(n, hostId = 0)`: the window's nth strip tab, 1-based; `n <= 0` is the last one.
- `focusChrome(hostId = 0)` -> `{ success }`: gives the window's chrome the keyboard (its address bar). A DOM
  `focus()` in the chrome only moves the caret; the keys keep going to the page view until main moves them.
  Refuses a window the user is not in.
- `focusPage(hostId = 0)` -> `{ success }`: gives the window's active page the keyboard and ends the hold below.
- `focusPageOf(tabId)` -> `{ success }`: `focusPage` for that tab's window, only when the tab is the one on
  screen there. For a navigation the chrome asked for (`TabViewManager.chromeNavigation`).
- `wire(entry)`: the keyboard hold. Should a tab's first page take the keyboard as it commits while the chrome
  asked for it before that page arrived (`entry.chromeHoldsKeyboard`), it is handed back on `did-navigate`, one
  tick later because a focus change made during the commit is ignored, and only if that page took it and is
  still the one on screen. A page that has already loaded is never held: a click into it keeps the keyboard.

## Who holds the keyboard

One view of a window has the keyboard: its chrome or one page. It moves only when the user clicks a view or
when this class moves it (`switchTo`, `focusChrome`, `focusPage`, `focusPageOf`). A page does not take it by
navigating: tab views are built with `focusOnNavigation` off ([TabViewFactory](TabViewFactory.md)). Electron's
default gave the keyboard to any view of the focused window each time its main frame navigated, shown or not,
so a silent or background tab took it from the box the user was typing in and closed the dropdown open there.
The hold above dates from that default and no longer has a page to take the keyboard back from.
