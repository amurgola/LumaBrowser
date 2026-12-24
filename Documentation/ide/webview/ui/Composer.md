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

## The app's text editor on the box (2026-12-24)

Once connected the app's text editor lies over the box ([LumaPage](LumaPage.md)). `grow()` sizes the box to its text
and to the editor's suggestion (`surface.contentHeight()`), so a suggestion that wraps is seen. `editorChanged()` is
the editor's status listener: it repaints the hint (`tab takes the suggestion` while one is shown) and grows the box.
Escape while the editor shows a suggestion is left to the editor (it takes the suggestion away and keeps the text).
