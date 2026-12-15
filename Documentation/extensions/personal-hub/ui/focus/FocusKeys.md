# FocusKeys

`extensions/personal-hub/ui/focus/FocusKeys.js`

The focus screen's keyboard: one `keydown` listener on the document that asks the view on screen for its map of key to handler and runs the match. Keys typed into a field stay in the field (Escape aside, which still skips an end note), Enter on a focused button stays the button's own, and nothing fires with Ctrl, Alt or Meta held. Every key also calls `onAny` (the page unlocks audio).

## Methods

- `new FocusKeys({ doc, keysNow, onAny })`; `install()` -> detach.
