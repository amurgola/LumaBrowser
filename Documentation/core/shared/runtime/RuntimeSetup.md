# RuntimeSetup

`core/shared/runtime/RuntimeSetup.js`

Base of a Setup page's runtimes section. [LlmRuntimeSetup](../../llm-server/ipc/LlmRuntimeSetup.md) and
[ImageRuntimeSetup](../../image-server/ipc/ImageRuntimeSetup.md) extend it with their catalog and installer.

## Methods

- `view({ force })` -> `{ view }`; `checkUpdates()` -> `{ updates }` (upstream answers cached five minutes per repo).
- `locate(event, runtimeId)` picks a folder, finds the executable in it and registers it -> `{ binaryPath, dir }`, or
  `{ canceled: true }`. No executable there is an error with `notFound: true`.
- `register(runtimeId, binaryPath)`; no path clears the registration -> `{ cleared: true }`.
- `uninstall(id)`.
- `_install(id, send, options)` for the subclass's `install`: streams progress through `send(type, payload)`, sends a
  failure as an `error` event and rethrows it with `code` and `detail`. The install wipes the runtime's folder, so
  `service.releaseRuntime(id)` runs first when the service has it, and `service.resumeRuntime(released)` last.

## A subclass

Sets `KIND`; may override `_releaseSources()` (the update check's fetchers) and `_onInstalled(id)`.
