# ClipAudio

`extensions/chatterbox-voice/ui/ClipAudio.js`

The reference clip's audio maths in the renderer, so main.js only sees 24 kHz mono 16-bit WAV.

## Members

- `ClipAudio.decode(arrayBuffer)`: any file the browser can decode, mixed to mono at `RATE` (24000).
- `ClipAudio.resample(samples, fromRate, toRate)`, `ClipAudio.join(buffers)`.
- `ClipAudio.encodeWav(samples, rate)`, `ClipAudio.toBase64(arrayBuffer)`, `ClipAudio.dataUrl(wavBase64)`.
