# WakeSpotterConfig

`core/wake-word/WakeSpotterConfig.js`

What the sherpa-onnx `KeywordSpotter` is built from: the model's graphs, the wake phrase as a keywords file, and the
two numbers that trade missed wakes against false ones.

## Methods

- `WakeSpotterConfig.build(entry, modelDir)` returns the spotter config for a
  [WakeModelCatalog](WakeModelCatalog.md) entry unpacked in `modelDir`: 16 kHz, 80 features, one CPU thread, the
  keywords file in the same folder.
- `WakeSpotterConfig.writeKeywords(modelDir, fsLike?)` writes `luma-keywords.txt` (the addon reads keywords from a
  file only).
- `WakeSpotterConfig.isInstalled(entry, modelDir, fsLike?)` is true when every file the entry names exists.
- Statics: `PHRASE` ("Hey Luma", what people are shown), `KEYWORD` (`HEY_LUMA`, the name a detection reports),
  `PRONUNCIATIONS`, `KEYWORDS_FILE`, `KEYWORDS_SCORE` (2.0), `KEYWORDS_THRESHOLD` (0.15), `SAMPLE_RATE`.

## Why

- The phrase is written in the model's own units, CMU phonemes with stress, once for each way people say it
  (`PRONUNCIATIONS`: the dictionary form, with the h dropped, with a quick "hey", as "heh", with the last vowel open).
  Every line reports the same keyword.
- The score and threshold are looser than the model's defaults (1.0 and 0.25): a first real voice in a real room
  was heard one time in five at those. Measured 2026-12-25 with all five pronunciations: no false wake in 5.4 hours
  of read speech at these values, nor at twice as loose; synthesized near misses ("hey Lucy") begin to wake past
  them. The spotter is one of two listeners: see [SpokenWakeCheck](../on-demand/ui/wake/SpokenWakeCheck.md).

## The stop phrase

The keywords file also holds "Luma, stop" (`STOP_KEYWORD` `LUMA_STOP`, `STOP_PRONUNCIATIONS`), and the wake phrase's
pronunciations include "okay Luma". A stop only means something while a session is thinking or speaking;
[WakeWordService](WakeWordService.md) reports it as `stop: true`.
