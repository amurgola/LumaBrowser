# TtsProbeVoice

`tools/tts-noise/TtsProbeVoice.js`

The speech engines of the `probe:tts-noise` command ([TtsNoiseProbeCli](TtsNoiseProbeCli.md)), outside the app:
the app's own [TtsWorkerSession](../../core/tts-server/worker/TtsWorkerSession.md) driven in-process over the
installed sherpa addon, and an optional sherpa speech-to-text recognizer for the round trip. CPU only (the
configs come from `TtsModelConfigBuilder` and `SttRecognizerConfigBuilder`, both `provider: 'cpu'`).

## Methods

- `new TtsProbeVoice({ appBaseDir, modelId, sttDir })`.
- `open()`: finds the voice with `TtsModelsScanner` under `<appBaseDir>/models/tts` (throws, listing what is
  installed, when it is missing), starts the worker session with the addon from
  `SherpaRuntimeLayout.addonDir(<appBaseDir>/runtimes)` and waits for `ready`; then loads the recognizer when
  `sttDir` is set (found with `SherpaSttScanner` in its parent folder).
- `synthesize(text)` -> `{ samples: Float32Array, sampleRate }`, the worker's PCM chunks joined. Uses the catalog
  voice's `defaultSid` and `speedScale` at speed 1, as the app does before the user changes them. An empty text
  makes no request and returns no samples.
- `transcribe(samples, sampleRate)` -> the recognizer's text, `''` without one.
- Getter `model`: the scanned voice.
