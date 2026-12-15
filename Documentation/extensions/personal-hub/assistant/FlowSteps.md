# FlowSteps

`extensions/personal-hub/assistant/FlowSteps.js`

Runs the assistant's wiring steps so one that fails never stops the next or the Hub: each step is caught and logged
as one line (`could not <name>: <message>`), steps under one queue key run one after another, a follow-up can wait
until every other step has settled (`whenSettled`), and `idle()` tells when everything started has settled.

## Methods

- `new FlowSteps({ log })`.
- `run(name, work)`: runs now; a throw or rejection is logged; a promise is tracked and never rejects.
- `queue(key, name, work)`: runs after everything queued under the same key has settled.
- `whenSettled(name, work)`: runs once every other tracked step has settled, those running now and any they start, so
  the work looks at the state they leave (FocusFlow's Idle next-task offer waits this way for the answer that left the
  screen Idle). Steps waiting this way never wait for each other; `idle()` waits for them too.
- `attempt(name, work)`: awaits one step of a sequence; a failure is logged and answers null.
- `idle()`: resolves when every tracked step, and every step those started, has settled.
