# VoiceForm

`extensions/chatterbox-voice/ui/VoiceForm.js`

The create / edit form of [VoiceCloningTab](VoiceCloningTab.md), bound to one object variable `form`.

## Members

- `VoiceForm.TEMPLATE`: name, description, language, the reference clip box (record, choose a file, level bar,
  hint, the clip transport, the measurement line, "Skip the first N seconds"), the transcript with "Transcribe
  automatically", "Use this voice in chat right away" (new voices only), error, Cancel and submit.
- `VoiceForm.draft(voice, status)`: the starting values (labels, notes and the recorder and transport fields too).
- `VoiceForm.collect(draft, clipBase64)`: `{ payload: { name, description, language, referenceText, audioBase64?,
  trimStartSec? } }` or `{ error }` (name required; a new voice needs a clip).
- `VoiceForm.measureText(analysis)`, `VoiceForm.submitLabel(editing)`.
- Constants: `RECORD_HINT`, `STT_READY_NOTE`, `STT_MISSING_NOTE`, `NO_CLIP`, `DEFAULT_LANGUAGES`, `DEFAULT_LIMITS`.
