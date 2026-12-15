# VoiceCloningTab

`extensions/chatterbox-voice/ui/VoiceCloningTab.js`

The "Voice cloning" Setup tab as one ResonantJs view; behaviour in [setup-ui](../setup-ui.md).

## Members

- `VoiceCloningTab.register(win)`: registers `{ id: 'chatterbox-voice', label: 'Voice cloning', mount }` with
  `win.LumaSetupExt`, or logs "[chatterbox-voice] LumaSetupExt not present".
- `new VoiceCloningTab(el, api)`, `mount()`: injects `setup-ui.css` once (`#cv-css`), mounts the view, `refresh()`.
- `settled()`: a promise for the moment the pane shows every change made so far.
- `refresh()`: reads `status`, sets the head attributions, the [EnginePanel](EnginePanel.md) values and the
  [VoiceCard](VoiceCard.md) rows; polls every `POLL_MS` (700) while an install or download runs. A failure shows
  "Failed to load voice cloning: ..." alone.
- `run(action, payload)`: one action; a failure becomes the warn notice "<action words> failed". Re-reads the state.
- `openForm(voice)`, `closeForm()`, `saveForm()`: the [VoiceForm](VoiceForm.md) (an edit loads the saved clip into
  the transport); a save sends `voices.create` or `voices.update`, then an ok notice.
- `transcribe()`: `voices.transcribe` for the new clip (inline) or the saved one (by id).
- `preview(voice)`: `voices.preview`, plays it, a notice with timing and the pitch comparison.
- `playClip(voice)`: plays or stops the voice's stored clip (`voices.clip`).

The microphone goes through [ClipRecorder](ClipRecorder.md), the clip's playback through
[ClipTransport](ClipTransport.md); both write their state into the form draft. A new clip is cut to
`limits.maxRefSec`, measured with `voices.analyze`, and sent as WAV base64 ([ClipAudio](ClipAudio.md)).
Confirmations use `window.LumaModal.confirm`.
