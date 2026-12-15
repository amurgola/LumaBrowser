# ClipRecorder

`extensions/chatterbox-voice/ui/ClipRecorder.js`

Records a reference clip from the microphone as raw PCM (no echo cancellation, noise suppression or auto-gain,
which made clones higher and thinner), reporting time and level each frame.

## Members

- `new ClipRecorder({ onTick(seconds, levelPercent), onLimit() })`.
- `start()`: opens the microphone; throws "Microphone unavailable: ..." when it cannot.
- `stop()`: the samples at `ClipAudio.RATE`, or null when nothing was captured.
- `recording`, `MAX_SECONDS` (30), `LEVEL_SCALE`.
