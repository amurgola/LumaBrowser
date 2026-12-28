# WakeSpotterBackend

`core/wake-word/WakeSpotterBackend.js`

Keeps the wake word worker ([WakeSpotterWorker](worker/WakeSpotterWorker.md)) running through the shared
[SherpaWorkerProcess](../tts-server/runtimes/SherpaWorkerProcess.md) (label `Wake word`), passes it the microphone's
audio and calls back each time the phrase is heard.

## Methods

- `new WakeSpotterBackend({ runtimesDir, onWake?, fork? })`: `runtimesDir()` is read live; `onWake({ keyword,
  startedAgoMs })` gets every detection; `fork` is a test seam.
- `state` (`idle | starting | ready | stopping | error`) and `lastError`, from the worker process.
- `isRuntimeInstalled()` is `SherpaRuntimeLayout.isInstalled(runtimesDir())`: the same sherpa engine voice uses.
- `ensureRunning(entry, modelDir)` keeps a running worker, otherwise writes the keywords file and starts one with
  [WakeSpotterConfig](WakeSpotterConfig.md)`.build`. Starts are serialized. Rejects with
  `The wake word model did not load within 60s.` when the worker is not ready in time.
- `feed(samples, sampleRate)` posts audio to a ready worker; otherwise the audio is dropped.
- `reset()` makes the worker forget the audio so far, for listening that starts again after a pause.
- `stop()`.
- Statics: `READY_TIMEOUT_MS`, `WORKER_FILE`.

## Behaviour

A worker `error` message is logged and the worker goes on. Its stderr is logged except for lines about the resampler
or the sample rate.
