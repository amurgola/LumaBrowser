# TabShareSettingsPage

`extensions/tab-share/ui/TabShareSettingsPage.js`

The Tab Share settings page: a ResonantView bound in place over
[settings.html](../settings.md) (`#ext-ts-settings`).

## Methods

- `new TabShareSettingsPage(owner, root)`: `owner` is the
  [TabShareRenderer](TabShareRenderer.md); `root` the settings container (null
  draws nothing).
- `render()`: the availability line, Stop all (disabled with no shares), one
  `tsShare` row per share keyed by id (title, address, dot, the watcher line
  from [ShareText](ShareText.md) or `Tab not running (link resumes when it is
  restored)`, the link-type select, Copy link, Open tab, Stop) or the
  `tsNoShares` empty text, and the streaming settings with their status lines
  and the Live page (experimental) switch.
  A streaming field that has focus keeps what the user typed.

Handlers: Stop all confirms (`Stop sharing every tab? Everyone watching is
disconnected.`) through Dialogs, then `stopAll`; a row's select calls
`setMode` and flashes [SavedBadge](../../ui-kit/ui/SavedBadge.md); Copy link
copies the share's URL and reads `Copied` for 1.5 s; Open tab shows the live
tab through `window.tabAPI.show`; Stop stops the share. The streaming fields
save on change through `updateSettings` (port defaults to 3478) with a Saved
tick after the switch row (never between the checkbox and its track), or an
alert with the error, then refresh.

## Globals

Reads `navigator.clipboard`, `window.tabAPI`, `document.activeElement`.
