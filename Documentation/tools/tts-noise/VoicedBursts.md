# VoicedBursts

`tools/tts-noise/VoicedBursts.js`

Reduces synthesized speech to its voiced bursts for the `probe:tts-noise` command
([TtsNoiseProbeCli](TtsNoiseProbeCli.md)), so a stray grunt shows up as a short group standing alone in silence.

## Methods

- `VoicedBursts.analyze(samples, sampleRate)` -> `{ durationSec, voicedSec, groups, strays }`, times in seconds.
  - Frames of `FRAME_SEC` (10 ms) are voiced when their RMS is at least `VOICED_SHARE` (8 %) of the clip's loudest
    frame.
  - Voiced runs closer than `JOIN_GAP_SEC` (60 ms) join into one group (`{ start, end }`).
  - A stray is a group, not the first, of at most `STRAY_MAX_SEC` (150 ms) with at least `ISOLATION_GAP_SEC`
    (150 ms) of silence before it and after it (or the clip's end after it).

## Why these numbers

The grunt measured on Kokoro v0.19 was a 100 ms group 240 ms after the last word. Speech at speed 1 keeps its gaps
between words under 150 ms, and the shortest real isolated word is longer than 150 ms, so clean controls show no
strays.
