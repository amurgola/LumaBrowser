# TtsNoiseVerdict

`tools/tts-noise/TtsNoiseVerdict.js`

Judges one `probe:tts-noise` case ([TtsNoiseProbeCli](TtsNoiseProbeCli.md)) against its control.

## Methods

- `TtsNoiseVerdict.judge(caseRun, controlRun)` -> `{ flagged, reason, extraSec, extraWords }`. Each run is
  `{ bursts, transcript }` with `bursts` from [VoicedBursts](VoicedBursts.md).
  - Wordless case (`controlRun` null): flagged when it has more than `WORDLESS_VOICED_MAX_SEC` (20 ms) of voice;
    `extraWords` is everything heard.
  - Otherwise: flagged when the case has more stray bursts than the control; `reason` gives their times.
  - `extraSec` is the case's duration minus the control's; `extraWords` are the transcript words the control's
    transcript does not account for (each control word cancels one occurrence). Both are reported, not judged:
    espeak reading a symbol out ("slash") also adds words and time.
