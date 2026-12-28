# IdleCue

`core/llm-server/ui/js/voice/IdleCue.js`

The "still with you" blip while waiting: two sine notes a fourth apart every
2.6 s after a 1.4 s grace, silent while speech plays.

## Methods

- `new IdleCue(scheduler, isWaiting)`; `start()`, `stop()`.
- `IdleCue.note(ctx, frequency, at)`: one soft sine note at a context time; also what
  [WakeChime](../../../../on-demand/ui/wake/WakeChime.md) plays.
