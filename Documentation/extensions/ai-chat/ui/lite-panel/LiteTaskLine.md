# LiteTaskLine

`extensions/ai-chat/ui/lite-panel/LiteTaskLine.js`

The side panel's one line on the open conversation's running background jobs ("2 tasks
running · Fox · queued"), in the words of the LLM tab's strip
([ConversationJobsText](../../../../core/llm-server/ui/js/chat/jobs/ConversationJobsText.md)
`count` and `line`). It writes the panel view's `jobsText`; `#aiChatJobs` is hidden
while it is empty.

## Methods

- `new LiteTaskLine({ view, api })`.
- `refresh(conversationId)`: forgets the jobs, then reads `convJobs.list` for that
  conversation (none for null); a reply for a conversation no longer on screen is dropped.
- `onEvent(ev, conversationId)`: a `changed` job event adds or replaces the job, a
  `finished` one removes it; other conversations' events are ignored.
- `text()`: the line, '' when nothing runs.
- `paint()`: writes the line and draws it.

## Globals

None.
