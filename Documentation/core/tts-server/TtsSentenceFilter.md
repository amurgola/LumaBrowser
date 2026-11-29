# TtsSentenceFilter

`core/tts-server/TtsSentenceFilter.js`

Drops the sentences of a synthesis request that hold nothing to read, before
[TtsServerService](TtsServerService.md) sends the text to the sherpa worker.

## Methods

- `TtsSentenceFilter.speakable(text)` cuts the text after every run of `.`,
  `!` or `?`, keeps the pieces that contain a letter (any script) or a digit,
  joins them back and trims. Returns `''` when nothing readable is left
  (`';'`, `')'`, `'...'`, `null`).
- Statics: `SENTENCE_END` (the split pattern), `READABLE` (`\p{L}` or `\p{N}`).

Text whose every sentence is readable comes back unchanged apart from the
trim, so clean text sounds exactly as before. Examples:

| in | out |
| --- | --- |
| `She left."` | `She left.` |
| `See the notes.)` | `See the notes.` |
| `She left. ;` | `She left.` |
| `Stop. . Go.` | `Stop. Go.` |
| `He said "stop." Then he left.` | unchanged |
| `;` | `''` |

## Why

The owner heard a short "uuf" about once every 200 words. The probe
(`npm run probe:tts-noise`, [TtsNoiseProbeCli](../../tools/tts-noise/TtsNoiseProbeCli.md))
found the cause on 2026-11-28:

- sherpa's espeak front end (Kokoro v0.19; KittenTTS and Piper also phonemise
  through espeak, not measured) cuts the request into sentences after `.`, `!` or `?` and voices
  each one alone (its debug log says "Number of sentences: 2" for
  `Then it looked at the bird outside."`).
- A sentence with no word in it, here the lone closing quote, comes out as
  0.18 s of extra audio holding a 100 ms voiced burst; the speech-to-text round
  trip hears it as "and". 13 of the 17 shapes the probe tries after a sentence
  end (closing `"`, `'`, curly quote, `)`, `]`, `}`, `!)`, `?"`, `. ;`, `. )`,
  `. -`, `.";`, `. .`) did it; `. :` and `. *` were read out as "colon" and
  "asterisk" instead, and a quote after `...` was not split off at all.
  Kokoro v1.1 reads English through its lexicon and did not split these.
- A request with no word at all (`;`, `)`, `"`, `,`) makes the same burst on
  both Kokoro v0.19 and the multi-language v1.1 (v1.1 is heard as "yeah").
- Semicolons, colons, brackets and other symbols inside a sentence were not a
  cause: each measured the same length and the same transcript as its control
  with a comma or the symbol removed.

Readable means letter or digit because that is what the phonemiser turns into
speech; a sentence of symbols alone is either the grunt or espeak naming the
symbol, and neither belongs in a spoken reply. Unicode letter classes keep
every script readable, so non-English text for the multi-language voice is
never dropped.

## Callers

- [TtsServerService](TtsServerService.md) `_runSynthesis`, for sherpa voices
  only (extension engines have their own front ends).
- `tools/tts-noise/TtsNoiseProbeCli` applies it unless `--raw`, to mirror the app.
