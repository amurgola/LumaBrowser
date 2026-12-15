# VoiceBridge

`core/llm-server/ui/js/chat/voice/VoiceBridge.js`

The chat's side of voice. It builds the controller from the injected
`voiceFactory` on first composer render (only when the API has `voice`), lets
it submit and abort turns, feeds it stream deltas and turn ends, and owns the
Read aloud button on each settled reply (offered only when the API exposes
`voice.tts`).

## Methods

- `ensure()`, `active()`.
- `startConversation()`: a new chat (`ConversationView.newChat`) and the controller's `startNow()`; resolves true
  when the loop is live. A loop already live keeps its conversation and resolves false.
- `stopConversation()`: the controller's `stop()`.
- `onDelta(text)`, `onTurnDone(aborted)`, `onTurnError()`.
- `canReadAloud()`, `readAloud(message, btn)` (the reply minus its choices fence;
  reasoning is never included), `stopReading()`.
- `readButton(messageId, readingKey, readingState)`: the variables of a reply's
  read-aloud button (`reading`, `readingState`, `speakTitle`, `speakIcon`), which
  [TurnActions](../turns/TurnActions.md) puts in each reply's model and its
  `SPEAK` template binds.
- The controller's `onReadingChange(key, state)` writes `readButton` again on
  every reply's [TurnView](../turns/TurnView.md) on screen, so each button
  follows the reading (start, playing, end).
