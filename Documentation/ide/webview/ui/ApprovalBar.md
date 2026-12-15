# ApprovalBar

`ide/webview/ui/ApprovalBar.js`

The approval bar: Allow once / Allow for this run / Deny, also on the y, a and n keys (Escape denies). Its markup is
`#approval` in `ide/webview/index.html`, bound to the page view's `approval` object
`{ open, icon, title, detail }`; `hidden` follows `approval.open` and the buttons call the `allowOnce`, `allowRun`
and `deny` handlers.

## Methods

- `ApprovalBar.initialState()`, `ApprovalBar.handlers(page)`: its variable and handlers on the page view (LumaPage).
- `new ApprovalBar(view, container, page)`; `isOpen()`, `show(p)` (from a `tool` frame with phase `approval`; focuses
  Allow once once drawn), `hide()`, `decide(decision)` (sends `approve { decision }`). `lastParams` keeps the last
  approval's params for a denied row.

## Globals

Adds a `keydown` listener on `document` (the y, a, n and Escape keys answer wherever focus is).
