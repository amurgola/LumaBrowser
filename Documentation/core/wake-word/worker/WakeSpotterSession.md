# WakeSpotterSession

`core/wake-word/worker/WakeSpotterSession.js`

One wake word worker lifetime: loads a sherpa `KeywordSpotter`, takes the microphone's audio as it arrives and
reports each time the phrase is heard. Driven by [WakeSpotterWorker](WakeSpotterWorker.md).

## Methods

- `new WakeSpotterSession({ post, exit, loadAddon? })` (`loadAddon` defaults to
  [SherpaAddon](../../tts-server/runtimes/SherpaAddon.md)`.load`).
- `handle(message)` dispatches on `type`; other messages are ignored.

## Protocol

- In: `init { config: { addonDir, spotterConfig } }`, `audio { samples, sampleRate }`, `reset`, `shutdown` (exit 0).
- Out: `ready`, `init-error { message }`, `wake { keyword, startedAgoMs }`, `error { message }`.

## Behaviour

- `startedAgoMs` is how long before the report the phrase began: the audio heard since the last reset, less the
  detection's first timestamp (0 when it has none). The listener uses it to keep the phrase's own audio.
- The stream is reset after each detection, on `reset`, and after a decode that throws. A failed decode loses that
  stretch of audio, never the worker.
