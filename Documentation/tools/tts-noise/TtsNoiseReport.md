# TtsNoiseReport

`tools/tts-noise/TtsNoiseReport.js`

Turns a `probe:tts-noise` run ([TtsNoiseProbeCli](TtsNoiseProbeCli.md)) into its Markdown report and summary line.

## Methods

- `TtsNoiseReport.markdown(run)`: title (voice, raw or filtered), the summary, a note when no speech-to-text model
  ran, and one table row per case, flagged cases first: id, group, flagged, why, duration, control duration, extra
  words, the text as sent, the transcript.
- `TtsNoiseReport.summary(run)`: `<n> of <m> cases flagged: <ids>.`
- `run` is `{ modelId, raw, sttUsed, results: [{ testCase, sentText, caseRun, controlRun, verdict }] }`.
