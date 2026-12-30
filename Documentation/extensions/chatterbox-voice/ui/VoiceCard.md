# VoiceCard

`extensions/chatterbox-voice/ui/VoiceCard.js`

One voice card of [VoiceCloningTab](VoiceCloningTab.md) as a ResonantJs row template, the list's empty sentence,
and the rows both are drawn from.

## Members

- `VoiceCard.TEMPLATES`: `cvVoice` (name, description, chips, the KittenTTS 2 voice picker
  `select[data-kitten-preset]` drawn with `res-options` groups, and Play clip, Preview, Use in chat / In use, Edit,
  Delete), `cvVoice:empty` (the list uses `res-use-by="kind"`), `cvChip`.
- `VoiceCard.rows(status, formOpen, context)`: Chatterbox Turbo and KittenTTS 2 when available, then the empty
  sentence (no cloned voice and the form closed), then the cloned voices. `context`: `{ activeVoiceId, previewing,
  playingClipId, playingPreviewId }`.
- `VoiceCard.row(voice, context)`: one card's values; `preset` is two-way bound, so the `kittenPreset` handler
  reads it from the row. The preview button names what a click does: `Preview`, `Stop (synthesizing…)` on the card
  being synthesized (the other cards' Preview buttons are disabled meanwhile), `Stop preview` on the card playing.
- `VoiceCard.TURBO`.
