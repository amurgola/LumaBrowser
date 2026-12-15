# StageService

`extensions/personal-hub/assistant/focus/StageService.js`

The one calm screen (workstream C, P14): owns the queue of StageCards every workstream produces and the screen's state machine, so nothing else needs a surface of its own.

States: Idle, Working, Break, Interrupted, Ruling, EndNote, Debrief, NextTask. Idle -> Working (a session starts); Working <-> Break; Working or Break -> EndNote (end or skip) -> Debrief (when boundary cards wait) -> NextTask (when a NextTask card waits) -> Working (accepted) or Idle. Any state -> Interrupted (a Now card of kind Interrupt or OverdueDelegation) or Ruling (any other Now card), and back to where it was once no Now card is left. Cards delivered Now change the screen at once with their sound (BreakIn or Ruling). Cards delivered at a Boundary wait, silent and invisible, until the next boundary (or show at once, silently, while Idle). Several waiting cards show one at a time in StageCard.showOrder.

See [Contracts](../Contracts.md). The screen that draws it is [HubFocusPage](../../ui/pages/HubFocusPage.md).

## Contract

```text
Contract (frozen; C fills in this class):
  snapshot() -> StageSnapshot: state, the card on screen, the session. Never a count of what is queued.
  enqueue(card) -> StageCard: stores it (a live card with the same dedupeKey is replaced); adds the correction
    action when card.correction (C: only the one that can apply: "This should have waited" on a card that broke
    in Now, "This should have interrupted" on one that waited for a boundary); emits CardQueued { card }; when the screen changes, StageChanged { state, card,
    sound }.
  resolve(cardId, { actionId, input? }) -> StageSnapshot: closes the card; emits CardResolved { card, actionId,
    input, withdrawn: false } (the producer, and the priority engine for correction actions, act on it), then
    StageChanged.
  withdraw(cardId) -> StageSnapshot: the producer takes a card back; emits CardResolved { ..., actionId: null,
    withdrawn: true } and StageChanged when it was on screen.
  atBoundary(kind) -> StageSnapshot: kind is a BoundaryKind; shows the boundary cards. C calls it on
    BoundaryReached after producers have enqueued theirs (subscribe order: producers first).
Never: animates, ticks or hints at what is held while Working; plays a sound for a Boundary card.
```

## Construction

`constructor({ cards, focus, settings, bus, now = () => new Date(), taskTitle = () => '' })`: cards: [StageCardRepository](StageCardRepository.md); focus: [FocusSessionService](FocusSessionService.md) (the stage calls its `watch` when it has one); settings: [AssistantSettingsRepository](../AssistantSettingsRepository.md) (sounds); bus; now(); taskTitle(taskId): the title of a board task, which the end note names (a lookup that throws or answers nothing leaves the line out, never the card).

## Behaviour

- **One card on screen.** Exactly one live card is `Showing`; the rest are `Queued`. A Now card takes the screen from a boundary card (which goes back to `Queued` and returns after it) but never from another Now card: the second waits and sounds when it comes on. A boundary card on screen stays until answered, unless a Now card arrives or a session starts.
- **Order.** Now cards first (in show order), then the stage's own end note (producer `Focus`), then any other card of kind `EndNote` (the work log's off-board offer, [OffBoardOffer](../worklog/OffBoardOffer.md), which asks what to do with the session the note describes, so it follows the note although it is queued first, on `FocusEnded`; the first live run showed it before the note), then `StageCard.showOrder` (Ruling, ResurfacedTask, Delegation, Debrief, then NextTask last). The end note comes before the debrief, as the state machine above says, although `StageCardKind` lists `EndNote` after `Debrief`.
- **When boundary cards may show.** While no session runs, or after `atBoundary` until the next session starts. Not on a break. Between `end`/`skip` and `atBoundary` nothing boundary-delivered shows, so producers can enqueue on `BoundaryReached` and the end note still comes first.
- **The end note.** `atBoundary('End' | 'Skip')` after a session ended or was skipped enqueues the stage's own card ([EndNoteCard](EndNoteCard.md): kind `EndNote`, producer `Focus`, a text input; `Skip` for off-board work, or for a session on a board task the task's title and Finish for now, Completed, Hand it off, Move it, Remind me tomorrow; the last is named for the day the task would come back, "Remind me on Monday" before a weekend, read from the work hours in the settings with [TomorrowReminder](../pulse/TomorrowReminder.md)`.labelAt`, and plainly "Remind me tomorrow" when the settings cannot be read). Answered with text (`actionId: 'input'`, or any of the five answers about the task, which carry the note box's text), the stage calls `focus.addNote(card.links.sessionId, text)`. The follow-up cards of Move it ([SessionMoveCard](SessionMoveCard.md)) are the stage's own cards too, so they come on before the rest of the boundary's cards. A new session withdraws an unanswered end note. `CardResolved` for it carries `card.links.sessionId` and `card.links.taskId`, which is how the work log (G) sees the note.
- **Dedupe.** A live card with the same `dedupeKey` is withdrawn silently (no `CardResolved`, its producer sent the replacement). A replacement taking the place of the card on screen does not sound again.
- **Corrections.** `correction: true` gives the card the one correction that can apply: a card delivered Now (Interrupt, OverdueDelegation, a Ruling that broke in) gets only `correction.shouldHaveWaited` ("This should have waited"); a card delivered at a Boundary (Debrief and the others) gets only `correction.shouldHaveInterrupted` ("This should have interrupted"). A correction the producer listed itself keeps its label; the other one is dropped. `StageCard.CORRECTION_ACTIONS` keeps both ids.
- **Answers.** `resolve` accepts one of the card's action ids, or `'input'` when the card has an input; anything else throws `That card has no answer "x".`. An unknown card throws; a closed card returns the snapshot unchanged. Typed answers: Time is an ISO time, Duration a number of minutes, Text a string, Choice the option id (see [CardInputView](../../ui/focus/CardInputView.md)); the cards table keeps them as text (`JSON.stringify` for non-strings).
- **StageChanged** is emitted only when the state or the card on screen changes, with `sound` (`BreakIn` or `Ruling` when a Now card newly comes on screen, else `None`) and `soundId`, the user's sound id for that cue (`AssistantSettings.soundFor`, `''` when muted or for `None`). Session changes (start, break, resume) reach it through `focus.watch`. An interval ending changes no state, so it brings no StageChanged; the page hears FocusIntervalEnded and redraws its line.
- **Snapshot** is `{ state, card, session, at }` and nothing else: no count of what is queued.

## Methods

- `snapshot()`
- `enqueue(card)`: fills a missing `id` and `createdAt`.
- `resolve(cardId, { actionId, input })`
- `withdraw(cardId)`
- `atBoundary(kind)`

## Wiring

For integration (H). Nothing here runs until H constructs it.

- **Construct** (after the repositories, in this order):
  `focus = new FocusSessionService({ sessions: new FocusSessionRepository(db), settings: new AssistantSettingsRepository(db), bus, now })`, then
  `stage = new StageService({ cards: new StageCardRepository(db), focus, settings, bus, now })`. Pass the real `focus` to every workstream that takes `focus` or `stage`.
- **Subscribe** `BoundaryReached`: the producers first (D `DebriefService.atBoundary`, then F `PulseService.offerNextTask`), then `stage.atBoundary(payload.kind)`. The order matters: the stage shows what the producers enqueued, end note first.
- **Card answers**: `CardResolved` to the producer's `handleCard` by `card.producer`, and the correction actions to `PriorityEngine.handleCard`. Cards with producer `Focus` (the end note and its follow-ups): the stage keeps the note on the session itself; what the answer does to the task is [SessionEndAnswer](SessionEndAnswer.md)'s (routed by [AnswerFlow](../AnswerFlow.md)), and the work log reads the note from the event.
- **The next task**: F's `handleCard` for `accept` must call `focus.start({ taskId: card.links.taskId })`; that is what makes accepting the offer start the next session in one action.
- **Intervals**: the page calls `FocusSessionService.advance` when it sees the running interval is over. H may also call `focus.advance()` on each pulse tick so the interval cue sounds with no page open (it does nothing before the interval is over and nothing after it has marked it, so the cue sounds once).
- **Cold start**: when the screen reaches Idle with no card (`snapshot()` gives state Idle and card null, at launch or after the last boundary card), integration should ask F for the next-task offer (`NextTaskOffer`, enqueued as a Boundary card, which shows at once while Idle). The page's task-in-hand row (TaskPicker, from `getFocus().now`) stays as the fallback when F offers nothing.
- **Digest mount point**: the idle screen has one empty element, class `hub-fx-digest-slot` (`TaskPicker.DIGEST_SLOT`), below the find field, for F's digest view to mount into. It takes no room while empty.
- **The task in hand**: subscribe `FocusStarted` to `FocusService.setTask(session.taskId)` when the session has a task (an off-board session, `taskId` null with a `title`, leaves the task in hand as it is; catch a task the board does not know), so `getFocus`, the `hub_focus` tool, the chat context and the Dashboard widget name the task the session is on.
- **Renderer relay**: `bus.subscribeAll((payload, name) => HubBroadcast.emit('assistant.' + name, payload))`. The page listens for `assistant.StageChanged` and `assistant.FocusIntervalEnded`.
- **The assistant door**: `call('assistant', '<ServiceClassName>.<method>', [arguments])` must reach these methods (the page's [StageDoor](../../ui/focus/StageDoor.md)): `StageService.snapshot`, `StageService.resolve`, `FocusSessionService.start`, `FocusSessionService.takeBreak`, `FocusSessionService.resume`, `FocusSessionService.end`, `FocusSessionService.skip`, `FocusSessionService.advance`. Return values go back as plain objects (`toJSON`). The page also calls the Hub's existing `getTask`, `getFocus`, `listColumns` and `listTasks`.
- **Register the page** in `manifest.js` `dashboard.pages`: `{ id: 'focus', title: 'Focus', file: './ui/pages/HubFocusPage.js' }`, and add to `dashboard.assets`: `./ui/focus/StageDoor.js`, `StageView.js`, `CardView.js`, `CardInputView.js`, `SessionView.js`, `TaskPicker.js`, `FocusTimer.js`, `FocusKeys.js`, `FullscreenToggle.js`, `SoundPlayer.js`, `FocusStyles.js` (all under `./ui/focus/`). The `assistant` door method must be in `dashboard.api`. The Dashboard widget opens the page with `host.showPage('focus')`.
- **Settings**: the sounds are `AssistantSettings.sounds` (`BreakIn`, `Ruling`, `Interval` to a sound id) and `muted`. The ids [SoundPlayer](../../ui/focus/SoundPlayer.md) plays are `break-in`, `ruling` and `interval` (the defaults); any of them may be set for any cue, `''` silences one cue. A settings row for them is not built here.
- **Startup and shutdown**: nothing. State lives in `hub_assistant_focus_sessions` and `hub_assistant_cards`; after a restart a running session and the live cards are read back.

### Proposal for the user to approve: the focus page in its own chrome-less window

Not built and not work for integration until the user approves it: it is a core change (outside the extension). Today the page can only be a tab of the Dashboard, and the Dashboard tab is internal, so `TabWindows.openWith` refuses to move it (`TabEntry.isMovable` is false for internal tabs). The full-screen switch (core `TabFullscreen`) is the only way to park it alone on a monitor. The smallest change that gives one page in a plain window of its own, with no tab strip, address bar, Dashboard header or tabs:

1. `core/dashboard/ui/js/DashboardTabs.js`: read `?page=<pageId>&chrome=none` from `location.search`. `_savedTab()` returns `page` before session storage and the hash; `start()` adds the class `db-page-only` to `#dbRoot` when `chrome=none` (about 6 lines).
2. `core/dashboard/ui/css/dashboard-page.css`: `#dbRoot.db-page-only .db-page-head, #dbRoot.db-page-only .db-mode-slider { display: none; }` and `#dbRoot.db-page-only .db-pages { padding: 0; }` (3 lines; `.db-pages` already flexes to fill the root).
3. `core/dashboard/DashboardService.js`: `openPageWindow(pageId)` makes a `BrowserWindow` (`autoHideMenuBar: true`, the dashboard tab's `webPreferences` with `preload: this.tabPreloadPath`) loading `${this.tabHtmlUrl}?page=${encodeURIComponent(pageId)}&chrome=none`, one per page id (a second call focuses it; `closed` forgets it) (about 20 lines).
4. `core/dashboard/DashboardActions.js` `openPageWindow(pageId)`, `core/dashboard/DashboardIpcHandlers.js` channel `core.dashboard.openPageWindow`, `core/dashboard/preload/DashboardPreloadApi.js` `openPageWindow: invoke('core.dashboard.openPageWindow', 1)` (one line each).
5. `core/dashboard/ui/js/ExtensionWidgetHost.js`: `host.openPageWindow(pageId)` calling `api.openPageWindow('ext:' + extensionId + ':' + pageId)` (one line).

Events already reach a second window: `DashboardEventBroadcast.send` pushes to every webContents. To check when built: that `core.dashboard.ext.call` accepts a sender that is not the Dashboard tab (the handlers do not look at the sender today), and that the gateway URL is known when the window opens (else wait for `notifyGatewayReady`, as the tab does). With it, the focus page would add one quiet "Open in its own window" button beside the full-screen switch, calling `host.openPageWindow('focus')`.

## Whether the end note is posted

The constructor takes an optional `notePosted(taskId)` (wired in [AssistantServices](../AssistantServices.md) as: the task comes from a tracker). The end note of a session on such a task is built with `notePosted: true`, so its box says the note will be posted as a comment. A lookup that throws counts as not posted.
