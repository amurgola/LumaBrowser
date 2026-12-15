# Composer

`ide/webview/ui/Composer.js`

The prompt box: auto-grow (to 160px), ghost suggestion (Tab takes it), history on the arrows, Enter sends, Escape stops or clears, and the hint line.

Its markup is `#box` and `#hint` in `ide/webview/index.html`, bound to the page view: the input is two-way bound to
`draft`, `#ghost` shows `suggestion` (and the input's placeholder empties while it does), the send and stop buttons
follow `streaming` and `connected` (written by PageChrome), and `#hint` is the list `hint` of parts drawn by kind
(`hint:send`, `hint:suggest`, `hint:stop`, `hint:approvalsOff`, plain text otherwise; `Composer.TEMPLATES`).

## Methods

- `Composer.TEMPLATES`, `Composer.initialState()`, `Composer.handlers(page)` (`typed`, `composerKey`, `send`, `stop`).
- `new Composer(view, el, page)`: `el.input` is the textarea (focus and the height measurement).
- `value` (get/set, the `draft`), `suggestion` (get), `commit(text)` (history, then clear), `focus()`,
  `insertText(text)`, `useText(text)` (a starter prompt), `grow()` (draws, then sizes the input to its text),
  `setSuggestion(text)`, `setPlaceholder(text)`, `paintHint()`, `flashHint(text)`, `typed()`, `keydown(event)`.
