# TabContextMenu

`ui/shell/tabs/TabContextMenu.js`

The tab right-click menu: reload, duplicate, Pin tab / Unpin tab (regular tabs), Rename tab and, on a named tab, Reset tab name ([TabNameEditor](TabNameEditor.md)), move tab to new window (regular tabs, when the strip has more than one; the keyboard way to tear a tab off), copy URL, mute, Picture in picture / Exit picture in picture (only while the tab has a playing video that can float, or one floating), zoom, persist, extension items, close / close others / close to the right (never the pinned LLM tab; close others / to the right also skip user-pinned tabs).

## Methods

- `show(x, y, tabId)`.
- `show` asks main for the tab's picture-in-picture state before it opens. When the video could not be floated after all, the reason shows under the tab (`ToolbarTips.say`).
- `build(tab, tabId, video)` -> `{ items, map }`.

## Globals

Reads `window.tabAPI`.
