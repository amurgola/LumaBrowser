# LinkTargetRelay

`core/browser/tab-view/LinkTargetRelay.js`

Tells each window's chrome where the link under the pointer leads. Chromium reports it on every page as
`update-target-url` (an empty string when the pointer leaves the link); the relay sends it as `tab-view:link-target`
`{ url }` to the window the tab is in, where [LinkTargetBar](../../../ui/shell/nav/LinkTargetBar.md) draws it.

- Only the window's active tab is heard. Silent tabs are not wired; background and hidden persisted tabs are ignored.
- The address is taken back (`url: ''`) when the tab navigates (`did-navigate`) and when the window switches tab
  (`windowTabSwitched` of [TabViewManager](../TabViewManager.md)). A navigation inside the page (`did-navigate-in-page`)
  does not clear it: the document is the same, and Chromium reports the link gone if it is.
- It is a message of its own, not part of `tab:state`, so a hover never redraws the tab strip. A value the window
  already has is not sent again.

## Methods

- `new LinkTargetRelay({ registry, channel })`, `wire(entry)`, `onSwitched(hostId)`, `LinkTargetRelay.CHANNEL`.
