# TtsNoiseProbeCli

`tools/tts-noise/TtsNoiseProbeCli.js`

The `probe:tts-noise` command (thin entry `scripts/probe-tts-noise.js`). Synthesizes every
[TtsNoiseCases](TtsNoiseCases.md) case and its control with an installed sherpa voice, on the CPU and in plain
node, and flags the ones that make a sound their control does not: the short "uuf" the owner heard.

    npm run probe:tts-noise                                   # the app's selected voice, through the filter ("after")
    npm run probe:tts-noise -- --raw --wav                    # the same cases unfiltered ("before"), with WAVs
    npm run probe:tts-noise -- --model kokoro-int8-multi-lang-v1_1 --only end-

It reads the installed app (`%LOCALAPPDATA%\LumaBrowser`: the sherpa addon under `runtimes/tts-sherpa`, voices
under `models/tts`) and its settings (`%APPDATA%\LumaBrowser\settings.db`, read only) and writes nothing there.
No GPU and no LLM: one run of the 58 cases with the speech-to-text round trip took about a minute on Kokoro v0.19
and a few minutes on the multi-language v1.1 (its lexicons load slowly).

## Methods

- `new TtsNoiseProbeCli({ stdout? })`.
- `execute(argv)` resolves the exit code:
  1. parse ([TtsNoiseArgs](TtsNoiseArgs.md)); `--help` prints the usage and returns 0;
  2. open the voice ([TtsProbeVoice](TtsProbeVoice.md)): the app's own `TtsWorkerSession` on the model, plus the
     speech-to-text recognizer when one is set;
  3. for each case (`--only` keeps the ids containing the text): prepare the text the way the app does, through
     [TtsSentenceFilter](../../core/tts-server/TtsSentenceFilter.md) unless `--raw`; synthesize case and control;
     measure each with [VoicedBursts](VoicedBursts.md) and the round-trip transcript; judge with
     [TtsNoiseVerdict](TtsNoiseVerdict.md); print `FLAG|ok  <id>: <why>`;
  4. write `report.md` ([TtsNoiseReport](TtsNoiseReport.md)) to the output folder and print the summary;
  5. return 1 when any case is flagged, else 0. A thrown error is exit 2 (in the entry script).

An empty prepared text makes no request and counts as silence, as in
[TtsServerService](../../core/tts-server/TtsServerService.md).

## Results on 2026-11-28 (this PC, sherpa-onnx-node 1.13.4, parakeet-tdt-0.6b-v3 round trip)

| voice | `--raw` | filtered |
| --- | --- | --- |
| kokoro-en-v0_19 (the selected voice) | 26 of 58 flagged: 13 after-sentence-end shapes (0.18 s longer than the control, a 100 ms burst at 1.85 to 1.96 s, heard as "and") and all 13 wordless requests (100 ms of voice each; `:` `!` `*` read as words) | 0 of 58 |
| kokoro-int8-multi-lang-v1_1 | 13 of 58: the wordless requests (100 to 150 ms, heard as "yeah") | 0 of 58 |

The inline symbol cases (`; : ( ) [ ] { } / \ & % + = < > _ | ~ ^ # @ *`, currency, degree, Cyrillic, CJK, a stray
quote) and the long sentence with 13 semicolons flagged nothing on either voice: espeak reads some symbols out
("slash", "backslash", "tilde", "hash", "asterisk", CJK as "Chinese letter"), but none adds a burst.
