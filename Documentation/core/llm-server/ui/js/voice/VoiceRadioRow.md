# VoiceRadioRow

`core/llm-server/ui/js/voice/VoiceRadioRow.js`

One radio row of the picker (microphone, recognition model, voice): the
templates and the rows they are drawn from.

## Methods

- `TEMPLATE`: a `.cm-voice-mic-row` label with the radio (named by the row's
  `group`, checked by its `checked`) and its text; a pick calls the view's
  `pickRadio` handler. `HEADING`: a `.cm-voice-sec` heading in the same list.
- `row({ key, group, text, checked, title? })` and `heading(key, text)`: the
  rows (`kind` `choice` or `sec`, every property present).
- `choose(rows, picked)`: marks the picked row as the list's one checked row.
- `tooltip(entry)`: the row's hover text, the entry's description (or name) then `License: <license>` when the
  catalog gives one, so CC-BY models (Pocket TTS, Parakeet, Piper LibriTTS-R) carry their credit where they are
  chosen. Full notices: the speech-models section of `THIRD-PARTY-LICENSES`.
- `downloadSuffix(sizeBytes)`: " · N MB download".
