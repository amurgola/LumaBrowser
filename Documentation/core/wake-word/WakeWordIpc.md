# WakeWordIpc

`core/wake-word/WakeWordIpc.js`

IPC controller for the wake word. Routes only; no logic.

## Methods

- `WakeWordIpc.register({ service, overlay, mainWindow })` registers:
  - Listener channels, answered only for the Live panel's window (`overlay.isOwnSender`), else `undefined`:
    `wake-word:listen` -> `listen()`, `wake-word:pause` -> `pause()`, `wake-word:microphone-failed` ->
    `microphoneFailed(reason)`, `wake-word:audio` -> `hear(samples, sampleRate)`,
    `wake-word:send` -> `send(...)`, `wake-word:abort` -> `abort()`, `wake-word:judge` -> `judge(args)`.
  - Open channels (Settings and the listener): `wake-word:get-state` -> `freshState()`, `wake-word:set-enabled` ->
    `setEnabled(on)`, `wake-word:set-always-on` -> `setAlwaysOn(on)`.
  - Pushes: `wake-word:state` to the panel and the shell window, `wake-word:detected` to the panel, and a turn's
    events to the panel as `wake-word:chat-event { requestId, type, payload }`.

A send that throws becomes an `error` event plus `{ success: false, error }`. The service is
[WakeWordService](WakeWordService.md); the listener is
[WakeController](../on-demand/ui/wake/WakeController.md).
