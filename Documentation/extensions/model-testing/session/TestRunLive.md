# TestRunLive

`extensions/model-testing/session/TestRunLive.js`

The live snapshot of an in-flight test run, read by the Setup tab and the `run-gambit`
command through the `status` action.

## Shape

`{ running: true, modelPath, suiteIds, toolRouterStates, startedAt, server, router, suiteId, toolRouter, total, done, taskId, group, turn, capabilities, outcomes }`

- `toolRouterStates`: the router states the run plays its suites with, in order
  (`['off', 'on']` when it tests both).
- `server`: `'starting'`, `'started'` or `'failed'` while the chat server is brought up on
  the model; null when it was already up.
- `router`: the same steps while the tool router is brought up for an "on" pass; null
  when it was up or is not wanted.
- `suiteId`, `toolRouter`, `total`, `done`, `taskId`, `group`, `turn`, `capabilities`: the
  suite being played and the router state it is played with; reset by
  `beginSuite(suiteId, toolRouter)`.
- `outcomes`: one entry per finished task across the whole run,
  `{ suiteId, toolRouter, taskId, group, score, passed }` or
  `{ suiteId, toolRouter, taskId, group, skipped: <reason> }`.

## Methods

- `new TestRunLive({ modelPath, suiteIds, toolRouterStates, startedAt })`.
- `noteServer(state)`, `noteRouter(step)`, `beginSuite(suiteId, toolRouter)`.
- `apply(progress)` mirrors one suite progress event (`resolved`, `task`, `turn`,
  `result`, `skip`).

## Why

A Setup tab's bridge has no event channel, so the run is followed by polling. A tab
reloaded mid-run rebinds to the snapshot instead of showing an idle button that then
refuses with "already running", and the one ordered `outcomes` list lets the CLI print
each task line exactly once with a cursor.
