# VoiceActivityDetector

`core/llm-server/ui/js/voice/VoiceActivityDetector.js`

Finds utterances by RMS against an adaptive noise floor (slow EMA while not
capturing; threshold `max(0.012, floor * 3)`), with a pre-roll ring of about a
second so late starts keep the first words. Two loud frames start an
utterance. Over the assistant (an interruption) it needs 3 of the last 5 frames
at 2.0 times the threshold, and ignores the first 350 ms of each clip of its own
audio. A window rather than a run, because spoken words dip between syllables:
the earlier rule (four frames in a row at 2.4 times) missed every interruption
in a 2026-12-05 test against a real host, and 3 of 5 at 2.0 times caught each
of those recordings within about half a second (the pre-roll keeps the first
words). Two loud blips in five frames stay echo. Silence below 0.7 times the
threshold for `silenceMs` (800) or 30 s of capture ends it.

## Methods

- `process(samples, now, { speaking, lastAudioStart })` returns `'start'`, `'end'` or `null`.
- `begin(frames, now)` starts a capture of an utterance already under way, whose opening something else heard (the
  wake word); `frames` is what was heard of it so far.
- `takeUtterance()` returns `{ frames, startedAt }` and clears the capture; field `capture`.
- `reset()`; `VoiceActivityDetector.durationMs(frames)` (2048-sample frames at 16 kHz).
