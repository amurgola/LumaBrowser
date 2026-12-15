# ClipTransport

`extensions/chatterbox-voice/ui/ClipTransport.js`

Play / pause / stop with a position readout over one `Audio`, for the clip in the [VoiceForm](VoiceForm.md). It
holds no DOM: each change is reported as `{ ready, playLabel, timeText, label }`.

## Members

- `new ClipTransport(onChange)`, `state`.
- `load(src, label)`, `setLabel(label)`, `togglePlay()`, `stop()`, `unload()`.
- `EMPTY_TIME` ("0.0 / 0.0 s").
