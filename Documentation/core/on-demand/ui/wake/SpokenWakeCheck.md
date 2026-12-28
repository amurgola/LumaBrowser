# SpokenWakeCheck

`core/on-demand/ui/wake/SpokenWakeCheck.js`

The second way the wake phrase is heard, with the speech recognition model instead of the small spotter. When
somebody starts speaking after a pause, what they have said is transcribed once a moment in and again when they
stop; a transcript that opens with "Hey Luma" is a wake.

## Methods

- `new SpokenWakeCheck({ api, win, sampleRate, onWake, parts? })`: `api.voice.transcribe` is the recognition,
  `sampleRate()` the microphone's rate, `onWake({ startedAgoMs })` is told the phrase opened an utterance that began
  that long ago. `parts` (tests): `{ detector, now }`.
- `hear(frame)`: every microphone frame while the phrase is listened for.
- `reset()`: listening starts over. The utterance being heard is dropped and a check still running no longer counts.
- Statics: `CHECK_AFTER_MS` (1400), `MIN_SPEECH_MS` (400).

## Behaviour

- Utterances are found by a [VoiceActivityDetector](../../../llm-server/ui/js/voice/VoiceActivityDetector.md) of its
  own. One early check runs 1.4 s after the utterance started (long enough for "Hey Luma" to have been said), and one
  when it ends. Checks run one at a time, in order.
- A wake is [WakeTranscript](WakeTranscript.md)`.opensWithPhrase(text)`: "Hey Luma" near the start. The name alone
  does not wake, since people talk about Luma too.
- `startedAgoMs` counts from the capture's start plus the detector's second of pre-roll, so the
  [WakeController](WakeController.md) hands the session the whole utterance.
- After a wake nothing more is heard until `reset()`. Recognition that fails or is missing is no wake.

## Why

A first real voice in a real room was heard by the spotter one time in five. The recognition model hears a real
voice far better, and it is loaded anyway for the session that follows. The spotter still covers speech that never
pauses (a television in the room), where no utterance start is found. The cost is a transcription or two per
utterance spoken near the microphone while the setting is on, on this computer.

## Timing, and the other use

- The early looks are `EARLY_CHECKS_MS` (900 and 1700 ms after the capture starts, which is itself about a quarter
  second into the speech). The first comes as "Hey Luma" ends, so the chime follows the phrase at once; before
  2026-12-27 a single look at 1400 ms made a first wake feel ignored, and the phrase was said twice. The second
  catches a phrase said slowly.
- `onText({ text, startedAgoMs })` replaces the phrase test for another listener: it is given every transcript and
  returns true once it has what it wanted. `earlyChecksMs: []` leaves only the look at the utterance's end.
  [WakeSession](WakeSession.md) uses the class this way to read what is said over a reply.
