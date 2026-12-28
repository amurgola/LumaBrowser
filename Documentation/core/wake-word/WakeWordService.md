# WakeWordService

`core/wake-word/WakeWordService.js`

The wake word in the main process: the switch, what is still missing before it can listen, the model download, the
spotter the microphone's audio is passed to, and the session's conversation turns. Extends `EventEmitter`.

## Methods

- `new WakeWordService({ db, voice, conversations, ... })`: `voice` is `{ sttReady(), ttsReady() }`
  ([VoiceReadiness](../../app/browser/VoiceReadiness.md)), `conversations` a
  [WakeConversations](WakeConversations.md), `startup` the
  [StartupSettings](../shell/settings/StartupSettings.md) that holds the login launch for "always on" (none: no
  login launch). `modelsDir`, `runtimesDir`, `catalog`, `backend`, `installer` and `log`
  have defaults (the model lives in `models/wake` under the app's data folder).
- `isEnabled()` reads `core.wakeWord.enabled`, off by default.
- `setEnabled(on)` stores the switch and clears the last error. On, it downloads the model when it is missing; off, it
  stops the spotter. Resolves `freshState()`.
- `isAlwaysOn()`: the switch is on and `core.wakeWord.alwaysOn` is true (off by default).
- `setAlwaysOn(on)` stores that choice. Resolves `freshState()`.
- `freshState()` resolves `state()` once speech recognition's readiness, which is read asynchronously and is false
  until first read, is current. It is what a first ask gets, so neither the settings row nor the listener starts
  from a stale "not set up".
- `state()`: `{ enabled, alwaysOn, phrase, engine, model, stt, tts, llm, ready, installing: { percent } | null, error }`.
- `listen()` starts the spotter when `ready` and resolves whether it is hearing.
- `hear(samples, sampleRate)` passes audio on while listening; `pause()` stops that and keeps the worker.
- `microphoneFailed(reason)`: the listener could not open the microphone. Stops the listening and holds
  "the microphone could not be opened (reason)" as the error.
- `send(args)`, `abort()`: the conversation turns.
- `judge({ heard, reply, request })` resolves whether words heard over a reply were the user speaking to the assistant
  ([WakeInterruptionJudge](WakeInterruptionJudge.md)); false when no judge was given.
- `WakeWordService.samplesOf(payload)`: a Float32Array from what crossed the process boundary.

## Events

- `state` (the new state) after the switch or "always on" changes, for each percent of the download, and on a failure.
- `wake` (`{ stop, startedAgoMs }`) when a phrase is heard: `stop` is true for "Luma, stop". One wake per `listen()`: the listener asks again once the
  session it started is over.

## Behaviour

`ready` needs the switch on, no error, the sherpa engine, the wake model, speech recognition, a voice and a selected
chat model. An error (a spotter that would not start, a microphone that would not open, a failed download) holds
until the switch is flipped again, so a broken model is not retried on every state read and the settings row says
why nothing is heard.

## Always on

"Always on" means the app starts when the user logs in and closing its window leaves it in the tray, listening
([MainWindow](../../app/window/MainWindow.md) asks `isAlwaysOn()` on close). After either switch changes, the login
launch is asked for or let go through `startup.keepAtLogin(isAlwaysOn())`, which registers it only when the user has
not, and takes back only what it registered. The choice is kept while the wake word is off, where it does nothing,
so it is back when the wake word is switched on again.

## Why

Off by default: an open microphone is the user's choice.
