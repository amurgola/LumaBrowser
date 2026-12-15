# AssistField

`core/llm-server/ui/js/chat-ext/AssistField.js`

The AI-fill action of a text box: the field's `assist()` says what to
generate, this streams the draft in while the box is locked with an accent
border, and the sparkles button becomes a stop button that keeps the partial
draft. It draws nothing itself: it writes the box's state and text through the
box it is given (a schema form's `field:assist` row, or an
[AssistBox](AssistBox.md) for a standalone input).

## Methods

- `new AssistField(field, { api, model, rootModel, siblingModel }, { state,
  write })`: `state` is reactive (`busy`, `streaming`, `status`); `write(text)`
  puts the text in the box and `model[field.key]`.
- `click()`: stops a running draft, else calls
  `field.assist({ api, model, rootModel, siblingModel, value, setStatus })`,
  which returns `{ messages, temperature?, modelRef?, timeoutMs?, noThink? }`
  to stream, a string to set directly, or `null`. Streams over
  `api.chat.completeStream` + `api.onChatEvent` (`delta`, `reasoning`, `done`,
  `error`); falls back to one-shot `api.chat.complete` (with the same lock and
  the busy pulse); otherwise says "AI drafting is only available in the desktop
  app." The final text goes through `field.assistClean(text)` or strip-think +
  trim.
- Stop calls `api.chat.completeAbort(requestId)` and settles with the partial
  after `STOP_SAFETY_MS` (1.5 s) if no `done` arrives.
- `AssistField.stripThink(text)`.
