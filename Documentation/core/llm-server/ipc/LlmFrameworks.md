# LlmFrameworks

`core/llm-server/ipc/LlmFrameworks.js`

The Setup tab's frameworks section: the view and the user's choices in it.

## Methods

- `new LlmFrameworks({ llmServerService })`.
- `view()`: `{ view }`, a [FrameworksView](../runtimes/FrameworksView.md) with `current` from
  `runtimeFollower.resolve()` and options from `frameworkOptions.describe` when the store has it.
- `setActiveBuild(frameworkId, runtimeId)`, `setFormatFramework(format, frameworkId)`,
  `setModelFramework(modelPath, frameworkId)`: store the choice (null clears it), follow the default runtime
  ([DefaultRuntimeFollower](../service/DefaultRuntimeFollower.md)) and resolve `{ view, serverStopped }`. The
  loaded model is stopped only when the choice moved the default model to another runtime and the server is not idle.
- `setOption(frameworkId, optionId, value)`: stores one option value for that framework (null removes it) and
  stops the loaded model only when that framework serves the default model. The RAM pin switch
  (`RAM_PIN_OPTION`, `pinModelRam`) also reconciles the pin (`ramPin.apply()`, awaited) so it starts or ends at
  once; a selection change that moved the default model to another framework does the same, since that framework
  brings its own switch.

IPC: `core.llmServer.getFrameworksView`, `setActiveBuild`, `setFormatFramework`, `setModelFramework`,
`setFrameworkOption` (registered in `LlmServerIpcHandlers._registerRuntimes`).

## RAM pin (fixed 2026-12-28)

Since the switch moved to the Frameworks card (2026-11-22) saving it only stored the value: nothing called
`ramPin.apply()`, so the pin followed its switch only at the next app start (`BackgroundStarts`). Seen live: after
the save the status stayed `enabled: true, state: 'idle'`. The reconcile is awaited so that the status the card
reads right after the save is already the new one.

## Why

A choice that does not change what serves the loaded model must not interrupt it: activating another Basalt
build while a GGUF is loaded changes nothing that is running.
