# LiveStage

`core/llm-server/ui/js/voice/LiveStage.js`

The full-screen face of a live voice conversation (the phone's assistant
launch, `.cm-live`, a `data-cm-overlay` dialog): an orb that moves with the
voice being heard, the state in a word ("Listening", "Thinking…",
"Speaking"), the user's words as they are recognised, and an End button. The
words, the state and `data-voice-state` are a
[ResonantView](../resonant/ResonantView.md) on the stage element; the orb's
level is the `--cm-live-level` CSS variable, written on every animation frame
(it rises at once and settles slowly). Opening and closing dispatch the
window event `luma-voice-stage` (`{ open }`) so the Android app can give it
the whole screen. A stage removed with the page around it stops on its own.

## Methods

- `new LiveStage({ level, onEnd, win? })`: `level()` is the RMS to show now,
  `onEnd()` the End button.
- `open(state?)`, `close()`, `setState(state)` (listening clears the words),
  `setCaption(text)`, `isOpen`.

## Used by

[VoiceController](VoiceController.md).
