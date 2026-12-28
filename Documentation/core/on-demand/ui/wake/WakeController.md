# WakeController

`core/on-demand/ui/wake/WakeController.js`

Runs the wake word in the Live panel's window: listens for the phrase while the feature is ready, hands the microphone
stream to a [WakeSession](WakeSession.md) when it is heard, and listens again when the session ends.

## Methods

- `WakeController.create({ api, win, hooks?, parts? })`: null without `api.wake` and `api.voice`. Hook
  `onChange(phase)`; `parts` (tests) `{ mic, session }`.
- `phase`: `off`, `armed` (listening for the phrase) or `session`.
- `start()` subscribes to state, detections and chat events, then refreshes.
- `refresh()` asks main for the state again. The panel calls it on each of its own state pushes, because readiness
  also depends on things that change elsewhere (a speech model, the chat model).
- `setPanelListening(on)`: the panel's own voice loop has the microphone. The phrase is not listened for meanwhile,
  and a running session ends.
- Static: `LEAD_MS` (400).

## Behaviour

- Arming opens the [WakeMic](WakeMic.md), asks main to `listen` and then gives every frame to both listeners:
  main's spotter, and [SpokenWakeCheck](SpokenWakeCheck.md), which transcribes the start of each utterance. The
  first wake from either starts the session; main is told to stop hearing either way. Disarming pauses main
  and releases the microphone.
- A microphone that cannot be opened is told to main (`wake.microphoneFailed`), which holds it as the state's
  error: the state is then not ready, so it is not tried again until the setting is switched off and on.
- A state that says the setting is off ends a running session at once. A state that is merely not ready (a speech
  model unloading) lets the session finish, and nothing listens after it.
- On a detection the session gets the audio since the phrase began plus 400 ms before it, so a clipped "Hey" still
  reads as the phrase.
- Speech recognition and the voice are warmed up when listening starts and again on a wake, so the first answer does
  not wait for them.

## During a session

- While the session is `busy` (thinking or speaking) every frame goes to the session's `hearOver`, and main's spotter
  is asked to listen again for the phrases that may interrupt: a report then calls
  `session.interrupt({ stop, frames })`. While the session listens for the user itself, the spotter rests, and a
  report is ignored.
- "Luma, stop" reported with no session is nothing to stop: main is asked to listen again.

## Keeping the models loaded

While the phrase is listened for, speech recognition and the voice are asked for every `KEEP_WARM_MS` (60 s), which
is shorter than their idle unload (five minutes by default). They stay loaded, so a wake after a quiet hour is
acknowledged at once instead of after the recognition model's load. A session needs no timer: it uses both.
