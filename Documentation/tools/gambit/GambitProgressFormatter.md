# GambitProgressFormatter

`tools/gambit/GambitProgressFormatter.js`

Turns the polled live snapshot of a test run into the stderr progress lines of `run-gambit`.

## Methods

- `new GambitProgressFormatter()` remembers what it has printed.
- `lines(live)` returns only what is new since the last call: the chat server line when `live.server` changes
  (`loading the model into the chat server…`, `chat server started|failed`); the tool router line when
  `live.router` changes (`starting the tool router…`, `tool router started|failed`); once per suite and tool
  router state, when its capabilities are known, `<suiteId>[ (tool router on|off)]: N tasks`, with
  `; web UNREACHABLE (web tasks will skip)` when the web target could not be reached; then one line per new entry of
  `live.outcomes`: `  NN%  group/task` or `  skip  group/task (reason)`. `live` is the
  [TestRunLive](../../extensions/model-testing/session/TestRunLive.md) snapshot, or the finished run's `{ outcomes }`
  to flush the tail; null gives no lines.
