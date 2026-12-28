# OnDemandVoice

`core/on-demand/ui/voice/OnDemandVoice.js`

The panel's voice loop, a compact form of the LLM tab's voice controller. It owns no audio code: the microphone,
speech detection, WAV encoding, playback and sentence chunks are the chat's own parts (`core/llm-server/ui/js/voice`),
so a tuning change there reaches both loops.

The microphone picked in the chat's voice mode is remembered per page origin, and this panel is a `file://` page,
so it listens on the system default.

## Methods

- `OnDemandVoice.create({ api, win, hooks, parts, minWords })`: null without `api.voice`.
  Hooks: `onState`, `onPartial`, `onUtterance`, `onSetupNeeded`, `onMicError`,
  `onBargeIn`. An `onUtterance` that returns false declines the utterance and the
  loop goes back to listening. `parts`: `{ mic, player, detector, now }`, for tests
  and for a caller that shares its microphone and speaker
  ([WakeSession](../wake/WakeSession.md)). `minWords` (default 2) is the shortest
  utterance handed over.
- `start()`, `stop()`, `isOn()`, `state` (`off | starting | listening | capturing |
  transcribing | waiting | speaking`).
- `beginCapture(frames)`: the user is already mid-sentence (the wake word was just
  heard); capture goes on from `frames`. Only while listening.
- `setWaiting()`, `onDelta(text)`, `onTurnDone()`, `onTurnError()`,
  `setSpeak(on)`, `speaks()`, `stopSpeaking()`.

## Behaviour

Frames go to [VoiceActivityDetector](../../../llm-server/ui/js/voice/VoiceActivityDetector.md). A start while speaking
is a barge-in (playback stopped, synthesis aborted, `onBargeIn`). While
capturing, a preview transcription runs every 1.2 s. An utterance under 350 ms,
or under `minWords` words once bracketed noise is removed, returns to listening;
`NO_STT_MODEL`/`STT_RUNTIME_MISSING` stops the voice and calls
`onSetupNeeded`. Reply text goes through [SpeechStreamChunker](../../../llm-server/ui/js/voice/SpeechStreamChunker.md)
to `synthesize`; PCM chunks play on [PcmScheduler](../../../llm-server/ui/js/voice/PcmScheduler.md); once the turn
is over and nothing is pending or playing, the state returns to listening. A
synthesis that never reports back is dropped after 60 s.

## Not talked over

`talkOver: false` (the wake session) is for a microphone that hears the room and the reply itself. The loop then
ignores the microphone while a reply is awaited or spoken and for `SETTLE_MS` (400) after it, dropping what the
detector kept so the next utterance does not begin with the reply's tail; `onBargeIn` is never called. `beginCapture`
ends the settle at once. The default (`true`) is unchanged: speech over a reply interrupts it.
