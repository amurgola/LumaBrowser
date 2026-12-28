# WakeWordStatus

`ui/shell/settings/WakeWordStatus.js`

Words the help line of the "Wake on "Hey Luma"" row in Settings, General. Used by
[BrowserDataSettings](BrowserDataSettings.md).

## Methods

- `WakeWordStatus.textFor(state)`: the first that applies to the state of
  [WakeWordService](../../../core/wake-word/WakeWordService.md): off (what the switch does), the download's percent,
  the error, the one thing still missing (speech recognition, a voice, a language model, the wake word model), or
  that it is listening and how to end a conversation.
- Statics: `OFF`, `LISTENING`, `VOICE_SETUP`.
