# TabPreviewSession

`core/llm-server/chat/bridge/TabPreviewSession.js`

One turn's live tab preview: the tab the agent is on, parked inside its tool card,
frozen to a still frame when the tab goes away. That tab is the one the agent's
browser tools drive (its work tab, or one the model opened itself), or a web
lookup's silent tab for as long as that one is open.

## Methods

- `TabPreviewSession.forRouter(router, hooks)`: manager from
  `BridgeGlobals.tabPreview()`, host tab from
  `router.llmServerService.pinnedTabId`.
- `new TabPreviewSession({ preview, hostTabId, hooks })`.
- `start(tabId)`: the tab the agent's browser tools act on now (the run's
  `onWorkTab`). It takes the card (`preview.attach({ tabId, hostTabId })` must
  return `{ success: true }`) unless a lookup has it, in which case it gets the
  card when the lookup closes. A repeat of the same tab does nothing.
- `show(tabId)`: a web lookup's silent tab takes the card.
- `release(tabId)` (async, call BEFORE the lookup's tab is closed): a lookup that
  has the card gives it back to the driven tab; with no driven tab its last frame
  is captured and stays in the card. Does nothing for a tab that does not have the
  card.
- `end()` (async): captures the frame, then detaches, then emits
  `{ phase: 'tab-end', tabId, frame }` (frame null when capture failed). No-op
  when nothing is attached. After it, nothing is shown any more.
- `tabId()`: the tab that has the card, or null.

Inert without a manager, a host tab or a tab id, when `preview.isEnabled()` is
false (the gear panel's "Watch the browser tab live"), and while another turn is
showing a tab (`preview.previewedTabId()` names one that is not this session's).
Never throws: attach, capture, detach and renderer hook errors are swallowed.

## Card events

The card is told about every change through `hooks.onToolEvent`:

- `{ phase: 'tab', tabId }`: this tab is live in the card now.
- `{ phase: 'tab-end', tabId, frame }`: it no longer is. When another tab takes
  over, the old tab's `tab-end` (frame null) comes first and the new `tab` right
  after: the page releases its slot on `tab-end` and reports the rectangle again
  for the new tab, which the manager needs before it paints anything.

So a turn that browses, looks something up and browses on emits `tab` (work tab),
`tab-end`, `tab` (lookup), `tab-end`, `tab` (work tab), and `tab-end` with the
final frame when the turn ends.

## Why

Capture needs a live, parked view, so it runs before detaching and before the
tab is closed. Surfaces without a pinned chat tab (web PWA, scheduled runs)
quietly get no preview.

Until 2026-12-25 only the first work tab of a turn was previewed and silent tabs
were refused by the manager, so a turn that only searched the web, or drove a tab
the model had opened with `create_tab`, showed nothing with the option on. A
lookup's frame is not captured when the card goes back to the driven tab (the
frame would be replaced at once, and a capture of a view that is not on screen
can take up to a second). A capture that is still running when another tab takes
the card detaches nothing: the preview is then that tab's.

The app has one live preview. A second turn running at the same time does not
take it from the turn that is showing a tab, or the first turn's card would be
sent the second turn's page.
