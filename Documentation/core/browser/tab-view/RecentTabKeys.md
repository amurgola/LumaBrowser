# RecentTabKeys

`core/browser/tab-view/RecentTabKeys.js`

Ctrl+Tab in recently used order, while the setting `core.browser.recentTabSwitching` (`ENABLED_KEY`, default off) is on.

## Methods

- `new RecentTabKeys({ db, walk })`; `walk` is a [RecentTabWalk](RecentTabWalk.md).
- `handle(windowId, event, input)`: Ctrl+Tab (Shift reverses) steps the walk, prevents the key and returns true.
  Ctrl going up, or down again, ends the walk.
- `watchChrome(window, windowId)`: feeds it the keys of a window's chrome.

Fed by the chrome of every window, by every tab ([TabPageEvents](TabPageEvents.md)) and by the On Demand panel, because
showing a tab moves the keyboard to its page. Off, Ctrl+Tab goes on to [Accelerators](../Accelerators.md) as before;
Ctrl+PageUp and Ctrl+PageDown always do.
