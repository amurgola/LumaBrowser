# TtsNoiseArgs

`tools/tts-noise/TtsNoiseArgs.js`

Parses the `probe:tts-noise` command line ([TtsNoiseProbeCli](TtsNoiseProbeCli.md)) into run options and holds the
`--help` text.

## Methods

- `TtsNoiseArgs.parse(argv, { env?, cwd? })` -> `{ raw, wav, only, modelId, sttDir, appBaseDir, outDir }`, or
  `{ help: true, ... }` for `--help` / `-h`. Throws on an unknown option or a missing value.
  - `--model <id>`: default the app's `core.voice.tts.modelId`, else `kokoro-en-v0_19`.
  - `--stt <dir>` / `--no-stt`: default the app's `core.voice.stt.modelPath` when that folder exists, else none.
  - `--app-dir <dir>`: default `%LOCALAPPDATA%\LumaBrowser`.
  - `--out <dir>`: default `<cwd>/tmp/tts-noise/probe-<model>-<raw|filtered>`.
  - `--raw`, `--wav`, `--only <text>`.
- The app's settings come from `%APPDATA%\LumaBrowser\settings.db`, opened read only with `node:sqlite`; a missing
  or unreadable file counts as no settings.
- Statics: `HELP`, `SETTINGS_FILE`, `TTS_MODEL_KEY`, `STT_MODEL_KEY`, `FALLBACK_MODEL_ID`.
