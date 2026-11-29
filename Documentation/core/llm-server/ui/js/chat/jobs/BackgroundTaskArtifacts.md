# BackgroundTaskArtifacts

`core/llm-server/ui/js/chat/jobs/BackgroundTaskArtifacts.js`

Puts what a background task made under the reply that asked for it the moment the host
says the task ended, while the reply's other tasks still run: five queued pictures appear
one by one under that reply, not all together with the results turn. Component
`taskArtifacts` of [ChatMode](../ChatMode.md), called by
[ChatSubscriptions](../ChatSubscriptions.md) for a `shown` event.

## Methods

- `show({ conversationId, messageId, artifacts })` -> whether the open thread took them.
  Only for the conversation on screen and a message it holds; anything else is left to
  the stored row, which the host has already written
  ([BackgroundTaskDisplay](../../../../chat/tasks/BackgroundTaskDisplay.md)), so the
  conversation shows them when it is opened.
- `BackgroundTaskArtifacts.addTo(message, artifacts)`: each artifact once (by id), after
  what the message already holds, as `{ id, title, type }`: on `message.toolCalls.artifacts`
  (what a stored row and the next turn's history carry) and, for a reply still being
  written, on its live `message.artifacts` list too (the one its turn draws from while it
  has any).

## Drawing

A reply still streaming repaints on its own pass (`stream.scheduleRender()`). A finished
one has its picture box rebuilt in place by
[ArtifactChips](../turns/ArtifactChips.md)`.sync`: one picture wide, several as a grid,
the bytes fetched by id through the media cache. A reader at the bottom of the thread
stays there as the pictures make it taller (`main.maybeScroll()`); one who scrolled up is
left where they are, and the strip's "1 ready"
([ConversationJobsStrip](ConversationJobsStrip.md)) takes them to the reply.
