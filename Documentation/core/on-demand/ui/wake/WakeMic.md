# WakeMic

`core/on-demand/ui/wake/WakeMic.js`

The one microphone stream that wake listening and the session it starts share, over
[MicCapture](../../../llm-server/ui/js/voice/MicCapture.md).

## Methods

- `new WakeMic(win, capture?)`; `sampleRate`.
- `open()` resolves once frames arrive and rejects as `getUserMedia` does; further calls share the stream. `close()`
  releases the microphone and forgets everything.
- `feedSpotter(onFrame)`: `onFrame(samples, sampleRate)` per frame, or null to stop.
- `recent(ms)`: the frames of the last `ms` milliseconds, oldest first, from a memory of 12 s (`MEMORY_MS`), long enough to still hold the start of a request that was heard as a wake only when the speaker stopped.
- `forVoice()`: a microphone for [OnDemandVoice](../voice/OnDemandVoice.md) that joins and leaves this stream instead
  of opening its own.

## Why

A wake is reported a moment after the phrase was said, with the request already under way. One stream and a short
memory mean no word is lost in the handover. Each frame is copied, because the audio processor recycles its buffer.
