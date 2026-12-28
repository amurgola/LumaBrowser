# OnDemandPanel

`core/on-demand/ui/OnDemandPanel.js` (started by `core/on-demand/ui/entry.js`)

The panel controller: state from main, the chat turn, the composer, drag and keys. It binds the page's markup
(`on-demand.html`) as one [ResonantView](../../llm-server/ui/js/resonant/ResonantView.md) mounted on the body: the
body's `expanded` / `collapsed` / `tile-live` classes, the tile dot, the header, the message log (drawn by
[Transcript](Transcript.md)'s templates), the hint line, the mic, speaker, close and send buttons and the composer
are bindings to the view's variables (`OnDemandPanel.initialState()`), and their clicks and keys are its handlers.

## Methods

- `new OnDemandPanel(win, doc)`; `start()`: mounts the view, creates the voice
  (when the API has one) and the wake word listener, subscribes to chat events and state, wires drag (tile:
  click opens; header: drag only, [PointerDrag](PointerDrag.md)) and Escape
  (collapse), shows the empty log, sends `ready` and applies `getState()`.
- `settled()`: a promise for the moment the page shows every change.
- `submit(text)`: needs a model; interrupts a running turn (abort, wait up to
  80 x 100 ms); adds the "You" bubble and a [ReplyStream](ReplyStream.md); sends
  `{ requestId, text, spoken }` (`spoken` when the speaker, TTS and voice are on);
  a `success: false` reply ends the turn with its error.
- `handleChatEvent(evt)`: only this request's events: `delta`, `rollback`,
  `tool` (run/done steps), `done` (aborted), `error`.
- `finishTurn({ error, aborted })`, `applyState(st)`, `loadHistory()`.
- Handlers: `close`, `send` (Stop while streaming), `composerKey` (Enter sends),
  `mic`, `toggleSpeak`, `example` (an example prompt is sent).

`applyState`: header (title or host, URL tooltip, model or "No model set up"),
tile dot (`ready`/`bad`; only `bad` is drawn), `tile-live` (no longer styled), expanded/collapsed. A tab change (unless
it shares the conversation, as a tab the page opened does) drops the running
turn and clears the log. Opening loads history, focuses the input once the panel
is drawn, and starts the mic when auto-voice is on. Status words come from
[PanelStatus](PanelStatus.md).

## Wake word

The panel's window also listens for "Hey Luma", open or not, through a [WakeController](wake/WakeController.md). The
panel tells it when its own voice loop is on (`setPanelListening`), so the two never hold the microphone at once,
refreshes it in `applyState`, and keeps its phase in the view variable `wakePhase` (`off | armed | session`).
