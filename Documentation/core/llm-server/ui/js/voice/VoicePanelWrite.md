# VoicePanelWrite

`core/llm-server/ui/js/voice/VoicePanelWrite.js`

Writes to the view of an open voice panel. The parts that fill a panel
([VoiceSetupRows](VoiceSetupRows.md), [MicPicker](MicPicker.md),
[SttChoice](SttChoice.md), [VoiceQualityChoice](VoiceQualityChoice.md))
fetch and install in the background, and the panel may have closed
meanwhile; its view then takes nothing more.

## Methods

- `VoicePanelWrite.to(view, values)` -> true when the panel was still open.
