# PageState

`ide/webview/ui/PageState.js`

What the page knows about its session (pushed by the host as `state` messages) and about the turn in flight.

## Methods

- Fields: `status`, `statusMessage`, `agent`, `model`, `root`, `approval`, `streaming`, `showReasoning`, `suggest`,
  `context`, `agents`, `conversationId`, `resumedMessages`, `ideName`, `turn`.
- `PageState.freshTurn()`: `{ tool, pendingTool, startedAt, lastDecision, followupsQueued, stopping }`.

## Model name (2026-12-24)

`modelLabel`: the model's name as LumaBrowser shows it, pushed by the host with `model`. `canAsk()` is true while
ready with a `modelLabel`: the app then answers the page's own questions (its model list, the editor's calls), which
came with the names. An older app sends none and is asked nothing.
