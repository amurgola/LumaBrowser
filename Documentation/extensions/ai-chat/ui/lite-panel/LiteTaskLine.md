# LiteTaskLine

`extensions/ai-chat/ui/lite-panel/LiteTaskLine.js`

The side panel's one line on the open conversation's running background jobs, above the
input (`#aiChatJobs`): "2 tasks running · Fox · queued". The panel is narrow, so this is
the LLM tab's strip ([ConversationJobsStrip](../../../../core/llm-server/ui/js/chat/jobs/ConversationJobsStrip.md))
reduced to its folded head line, in the same words
([ConversationJobsHtml](../../../../core/llm-server/ui/js/chat/jobs/ConversationJobsHtml.md)
`count` and `line`). No Cancel: stopping a task stays in the LLM tab or with the model's
`stop_background_task`.

## Methods

- `new LiteTaskLine({ el, api })`.
- `refresh(conversationId)`: reads `api.convJobs.list(conversationId)` (none for null, or
  for an api without `convJobs`); a conversation switched away from meanwhile is not
  painted.
- `onEvent(ev, conversationId)`: a `changed` job event adds or updates a job, `finished`
  removes it; other conversations' events are ignored. `conversationId` is the panel's
  current one, so a conversation the panel has just created picks up its tasks.
- `text()`: the line, or `''` while nothing runs.
- `paint()`: writes it and hides the element when empty.
