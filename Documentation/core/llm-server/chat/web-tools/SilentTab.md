# SilentTab

`core/llm-server/chat/web-tools/SilentTab.js`

Renders a page in a background LumaBrowser tab that never takes focus and
returns its content once settled. Shared by the web lookup and
[LiveApi](../LiveApi.md).

## Methods

- `SilentTab.make(browserService, { partition?, isAborted?, watcher? })` returns the
  `tabRender(url, opts)` function callers pass around. `watcher` is
  `{ opened(tabId), closing(tabId) }` or null: `opened` is called once the tab
  exists, `closing` before it is closed and is awaited (it may be async). A chat
  turn uses it to show the page live in its tool card and to take the last frame
  while the tab still exists
  ([TabPreviewSession](../bridge/TabPreviewSession.md)). A watcher that throws, or
  has only one of the two methods, changes nothing about the read; one that never
  answers is waited for `WATCHER_WAIT_MS` (2 s) per event and no longer, so the
  read keeps its promise of ending and the tab is still closed.
- `render(url, opts)` resolves the content or `null` on any failure, always
  within the settle budget (plus at most one poll interval), and the tab is
  always closed exactly once. `opts`: `html: true` (raw page, source type `full`) or `mode`
  (`markdown` default, `text`, `clean`, `full`); `needle` (text that means
  loaded); `timeoutMs` (settle budget, default 12 s, at least 3 s).
- `browserService` needs `createTab(url, { silent: true, kind: 'user',
  partition })` -> `{ tab: { id | tabId } }`, `getSource(tabId, { type })` ->
  `{ success, source }` and `closeTab(tabId)`.
- Statics: `PARTITION` (`persist:websearch`), `DEFAULT_SETTLE_MS`,
  `MIN_SETTLE_MS`, `POLL_INTERVAL_MS` (400), `STABLE_MIN_CHARS` (500),
  `OUT_OF_TIME` (the marker the budget race answers when time ran out).

## Settling

`createTab` does not wait for load, so the source is polled. Done when the
needle appears or, without one, when more than 500 characters hold still
across two polls (a cookie banner alone is shorter). A bot wall is never done,
since a real browser often passes it given time. On timeout the fullest clean
snapshot wins, then the fullest of any kind.

## Steps that never answer

The whole read (opening the tab, then polling) races a watchdog that fires at
the deadline or, checked every poll interval, when `isAborted()` turns true.
Whichever comes first ends the read with the best snapshot so far. This
matters because a page read can wait forever: Electron's
`executeJavaScript` first waits for the tab's next `did-stop-loading` when it
has no committed URL or its main frame is loading, and a tab whose only
navigation became a download (a `.xlsx` link) never fires it again. Closing
the tab is not relied on to settle that wait, so the stray poll is simply
abandoned. A tab whose `createTab` answers after the deadline is closed when
it arrives, without holding the caller.

## Why

One persistent partition keeps anti-bot clearance cookies, so repeat visits
look like one returning client. Callers own the upper bound of the settle time
(the lookup caps its timeout at 45 s, the live API at its own limit); the tab
only enforces the minimum a page needs to show it has settled.
