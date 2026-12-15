# VoicePanels

`core/llm-server/ui/js/voice/VoicePanels.js`

The panels the voice controls open: setup ("Set up voice conversation" or
"Set up read aloud", noting the engines run on this computer or on the host),
the microphone picker (devices, level meter, recognition model, voice quality,
Start) and notes. Each panel is one view in the [VoicePopover](VoicePopover.md):
`SETUP` and `MIC` are its markups, `TEMPLATES` its row templates (a radio
choice `voiceRow` or a heading `voiceRow:sec` from
[VoiceRadioRow](VoiceRadioRow.md), and a setup item). The parts that fill a
panel ([VoiceSetupRows](VoiceSetupRows.md), [MicPicker](MicPicker.md),
[SttChoice](SttChoice.md), [VoiceQualityChoice](VoiceQualityChoice.md))
write its variables (`note`, `setupItems`, `installLabel`, `micRows`,
`sttRows`, `voiceRows`, `privacyShown`, ...); a pick in a radio list reaches
the part whose `GROUP` the row names. The level meter's fill is the
MicProbe's own (it sets the width on each audio frame).

## Methods

- `new VoicePanels(api, { probe? })`; `openSetup(anchor, views, purpose)`,
  `openMic(anchor, initialErr, onStart)`, `openNote(anchor, title, text)`, `close()`, `isOpen`.
