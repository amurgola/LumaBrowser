# SherpaWorkerProcess

`core/tts-server/runtimes/SherpaWorkerProcess.js`

Supervises one resident sherpa-onnx `utilityProcess` worker: fork, the
init/ready handshake, crash detection and stop. Everything else the worker says
goes to the owner.

## Methods

- `new SherpaWorkerProcess({ workerPath, serviceName, label, readyTimeoutMs, onMessage?, onExit?, onStderr?, fork? })`.
  `fork(path, args, options)` defaults to Electron's `utilityProcess.fork`,
  required lazily. `label` (for example `TTS`) builds the messages below.
- `start({ env, initConfig, timeoutMessage })` forks with
  `{ serviceName, stdio: 'pipe', env }`, posts `{ type: 'init', config }` and
  resolves the worker's `{ type: 'ready', ... }` message. Rejects on
  `init-error` (text, else `<label> init failed`), on exit, or after
  `readyTimeoutMs` with `timeoutMessage`; init errors and timeouts also stop the
  worker. A start made while a stop is in flight waits for it before forking.
  Two starts at once are not guarded here: the owners serialize them.
- `post(message)` throws when there is no worker; `tryPost(message)` drops it.
- `stop()` posts `{ type: 'shutdown' }` and waits for the exit, killing the
  worker after `STOP_GRACE_MS` (3 s) and then waiting for the real exit. A
  worker that outlives the kill by another `STOP_GRACE_MS` is given up on: its
  requests are ended through `onExit` and anything it does later is ignored. A
  stop already in flight is joined.
- Getters: `state` (`idle | starting | ready | stopping | error`), `lastError`,
  `running`.
- Callbacks: `onMessage(message)` for every well-formed message other than
  `ready` / `init-error`; `onExit(err)` once per worker, when it exits, with
  `<label> worker exited unexpectedly (code=<n>).` (also stored as `lastError`,
  state `error`) when nobody asked, else `lastError` or `<label> worker exited.`;
  `onStderr(text)` for non-blank stderr. stdout is read and dropped.

## Why

The worker is released before it is asked to exit, so the exit handler can tell
a deliberate stop from a crash. stdout is drained because a piped stream nobody
reads can fill and stall the child, and onnxruntime is chatty at load. The kill
after a grace period keeps a wedged native call from blocking a stop.

Users: TtsServerService, `SherpaSttBackend` (core/whisper-server/sherpa,
label `STT`) and `WakeSpotterBackend` (core/wake-word, label `Wake word`).

## Changes (2026-12-28)

`stop()` used to forget the worker before it had exited, so a second stop
returned at once and the next start forked a second worker beside the first.
The first worker's exit then rejected the second one's start and requests, and
its stop reported `idle` over the live second worker, which nothing unloaded.
Now stops are joined, a start waits for the stop in flight, and exits and
messages count only from the current worker or the one being stopped. `idle` is
set only when no worker is current. A `ready` from a worker already being
stopped is ignored; it used to set the state back to `ready`.
