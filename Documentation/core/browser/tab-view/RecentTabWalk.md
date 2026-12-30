# RecentTabWalk

`core/browser/tab-view/RecentTabWalk.js`

Walks one window's tabs from the most recently used one back.

## Methods

- `new RecentTabWalk({ registry, switchTo })`.
- `step(hostId, direction)`: 1 further back, -1 returns, wrapping. The first step takes the order: the tab on screen,
  then by `lastActivatedAt`, then the tabs never looked at in strip order. Hidden and silent tabs are left out.
- `end(hostId)`: gives every tab but the one on screen its old `lastActivatedAt` back.

A tab picked some other way in the middle ends the walk and starts a new one; a tab closed in the middle is skipped.

## Why

Each step shows a tab, which stamps it as just used. Without the snapshot the second step would lead back to the
start, and without the old times the tabs passed through would count as used (the AI chat offers the last used page).
