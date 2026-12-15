# MicFailure

`core/llm-server/ui/js/voice/MicFailure.js`

Explains a getUserMedia failure (no device, busy, denied, other), and when
`api.voice.micAccessStatus` reports the OS blocking the app, says so and
tells the panel to show "Open microphone privacy settings".

## Methods

- `message(err)` (also used by the desktop-integration DictationRecorder).
- `explain(api, err)` -> `{ message, privacy }`: `privacy` is true when the
  OS blocks the app and `api.voice.openMicPrivacySettings` exists.
