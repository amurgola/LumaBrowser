# LiteThreadView

`extensions/ai-chat/ui/lite-panel/LiteThreadView.js`

The side panel's message thread in the legacy CSS vocabulary (`.ai-msg`,
`.ai-run-group`, `.ai-msg-step`, styles in the shell).

## Methods

- `new LiteThreadView({ messagesEl, api })`.
- `showThread(messages)`: replaces the thread with finished messages
  (`{ role, content, id?, artifacts?, notice?, toolCalls? }`); a `notice` entry goes to
  `appendNotice`.
- `appendMessage(role, content, { id, artifacts })`: "You:"/"AI:" label; assistant content
  through [LiteMarkdown](LiteMarkdown.md), user content as text. `id` is kept as
  `data-msg-id`; `artifacts` follow as cards ([LiteArtifactCards](LiteArtifactCards.md)).
- `appendNotice(m)`: the app's background-task results message as one slim step line,
  in the LLM tab's words ([TaskNoticeView](../../../../core/llm-server/ui/js/chat/turns/TaskNoticeView.md)
  `headline` and `detail`: "2 background tasks ended · 2 finished"), with the artifacts
  its row still carries (only what was not shown earlier, or all of them on an older row).
- `addArtifacts(messageId, artifacts)`: a background task's artifacts as cards under
  the message with that id, each once; false when the message is not in the thread.
- `startTurn()`: mounts the in-flight turn (a hidden, open `details.ai-run-group`
  "Working..." / "In progress", and an assistant message) and forgets answered cards.
- `renderTurn(state)`: stamps the reply's stored id (`state.assistantMessageId`) on its
  message once the meta event named it. With tools, shows the run group ("Working..."/"In
  progress" while running, else "Actions"/"N action(s)"), one step line per
  tool (`success`/`error`/`running`, "name: summary", "preparing..." for an
  unnamed tool; an artifact the reply made is a card that opens it) or a
  [LiteActionCard](LiteActionCard.md) for approval/takeover
  while running; opens the group for an action card and closes it when the turn
  ends. Paints the answer (hidden while empty and running), adds "Stopped
  before finishing." once for an aborted turn without error, and
  "Error: <message>" once for an error. The markdown is re-rendered only when
  `content` changed since the last paint and the action list only when a tool's
  name, status or summary (or `running`) changed, so a frame that merely moved
  the status phase does not re-parse the whole answer or rebuild the cards.
- `scrollToBottom()`.
