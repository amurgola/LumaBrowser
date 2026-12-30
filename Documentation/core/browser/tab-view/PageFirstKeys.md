# PageFirstKeys

`core/browser/tab-view/PageFirstKeys.js`

The shortcuts a web page answers before the browser does: Ctrl+U, Ctrl+S and Ctrl+Shift+C.

## Methods

- `leaveToPage(entry, action, input)`: true when the key must go through to the page. The press is noted.
- `takeUnclaimed(entry)`: the noted action, once, within `ANSWER_MS` (3 s); null otherwise.

## Flow

[TabPageEvents](TabPageEvents.md) leaves the key alone, the page handles it or not, and the tab preload
([UnclaimedKeys](../tab-preload/UnclaimedKeys.md)) sends `tab-view:key-unclaimed` when nobody took it.
`TabViewManager.runUnclaimedKey` then runs the command. The message carries no action, so a page can only confirm a
press main saw itself.

- A held key counts once.
- An internal tab keeps the key (the Code and Text editors save with Ctrl+S).
- Where the preload cannot answer (a `view-source:` tab, Chromium's PDF viewer) the browser acts at once.
- With the keyboard inside an iframe of a page nothing reports, so nothing happens: the frame may be an editor.

## Why

Main's `before-input-event` comes before the page. Taking these keys there would break underline in every mail
editor and saving in web apps, which work in Chrome.
