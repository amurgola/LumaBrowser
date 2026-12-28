# LocalServerPrep

`core/llm-server/chat/router/LocalServerPrep.js`

Gets the managed local server running the model a chat request asked for.

## Methods

- `new LocalServerPrep({ llmServerService, launcher, scanner, imageServerService })`; `imageServerService` is a getter.
- `prepare(wantBasename, imageCount, hooks, log)`: throws `NOT_CONFIGURED` (`No local model configured. Pick a model in Setup.`) without a default model; a stored runtime id is not needed, the launcher resolves the runtime that serves the model; a different stem is resolved by scanning `getModelsDirConfig().effectivePath` (first weight's basename) and saved with `setDefaults({ modelPath })`, else `Local model "x" was not found in the models directory.`; then, when `LocalRestartDecision` gives a reason: `hooks.onStatus({ phase: reason })`, `ensureStopped()`, `launcher.resolveAndStart(svc, { withVision })` (a throw becomes a failure). A failed start with an image service: `onStatus({ phase: 'reclaiming-vram' })`, `shutdown()`, stop and start once more. Still failing throws `LaunchErrorHints.errorFrom(result)`. With no restart reason the server is used as it is: after the ready log line, `llmServerService.reclaimCard()` (when the service has it) takes back a hotswap card a pool member displaced it from, logging `hotswap: took GPU <n> back from a pool member in <ms>ms` when it swapped (a restart leaves this to the launch, which acquires the card itself). Always ends with `runtimeServer.markActive()`.

## Requests take turns (2026-12-28)

`prepare` runs one request at a time: each call waits for the one before it (`_lastTurn`) and only then reads the
server and decides. Before this each request decided on its own. The server reads `idle` until a launch has
finished its preflight, card reads and planning, so every request that arrived during a cold start saw "not
running", stopped the launch in flight and started its own; with the retry after an image reclaim that made four
engine starts in eight seconds on 2026-12-23, one of which was left running untracked (see
[BaseRuntimeServer](../../../shared/runtime/BaseRuntimeServer.md), "Changes (2026-12-28)").

- Requests that overlap a cold start share its one launch: the first restarts, the others find the server ready
  when their turn comes and only take the card back and mark it active.
- A request that waited on a launch that failed, for the model it wants itself (`wantBasename`, or the configured
  model when empty), is rejected with that launch's error and starts nothing. A request for another model, one
  whose predecessor failed before any launch (an unknown model name), and one that arrives after the failure
  settled each start as usual.
- A request that has to wait while the server is not `ready` reports `hooks.onStatus({ phase: 'starting-server' })`
  and logs `waiting for the local request ahead: state=<state>`.
- A turn never rejects inside the line (`_takeTurn` resolves `null` or `{ error, model }`), so a failed request
  cannot hold up the ones behind it.

The paths that call the launcher without `prepare` (the Start button, placement, the fit test, the Model Testing
add-on, the image VRAM mediator, and [LocalServerStarter](../../service/LocalServerStarter.md) for extension slots
and grounding) do not join this line, and since later the same day they do not need to:

- A start `prepare` did not begin (one of those paths, or the reconnect at app start) reads `starting`, and
  `prepare` waits for it (`waitUntilSettled`, up to `JOIN_WAIT_MS`) before it decides, then judges the server it
  left like any other.
- The launcher itself joins a start in flight and claims the supervisor before planning
  ([LaunchRun](../../server/launcher/LaunchRun.md)), so those paths and a chat cold start share one launch.
- A start another caller stopped or refused (`BaseRuntimeServer.isSuperseded` on the result) is not retried after
  an image reclaim: the retry would stop that caller's server in turn. The request fails with that error.

## Why

The image servers may hold the cards the LLM needs (a 27B load crashed right after setup art loaded both); they reload on demand. `ensureStopped` force-kills any prior child so the launcher's VRAM reserve sizes against real free space.

## Drafter choice

`prepare` reads the configured model's saved drafter choice
(`getModelDrafterChoices()[stem]`, as `LlmDrafterChoices.keyOf`) and passes it to
[LocalRestartDecision](LocalRestartDecision.md) as `drafterKey`, so a swap made in Setup
reloads the server on the next chat turn. A service without the method passes nothing.
