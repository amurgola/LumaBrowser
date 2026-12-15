# LiteThreadView

`extensions/ai-chat/ui/lite-panel/LiteThreadView.js`

The side panel's message thread as rows of the panel view's `rows` list
([LitePanelTemplates](LitePanelTemplates.md) `aiRow` by `kind`). Every row has a key,
so a new row or a streamed frame redraws only what changed.

## Methods

- `new LiteThreadView({ view, messagesEl, api })`: the panel's ResonantView, the
  `#aiChatMessages` box it scrolls, the chat api for the cards.
- `showThread(messages)`: replaces the rows with finished messages
  (`{ role, content, id?, artifacts?, notice?, toolCalls? }`); a `notice` entry is a
  results line.
- `appendMessage(role, content, { id, artifacts })`: a `user` row (`text`, the content
  after a space) or an `assistant` row (`html`, [LiteMarkdown](LiteMarkdown.md)'s
  escape-first HTML); `id` is the row's `msgId` (`data-msg-id`); `artifacts` become its
  artifact rows ([LiteArtifactCards](LiteArtifactCards.md)).
- `appendNotice(m)`: the app's background-task results message as one slim line, in the
  LLM tab's words ([TaskNoticeView](../../../../core/llm-server/ui/js/chat/turns/TaskNoticeView.md)
  `headline` and `detail`), with the artifacts its row still carries.
- `addArtifacts(messageId, artifacts)`: pushes a background task's artifacts onto the
  artifacts of the row with that `msgId` (a turn row included), each once; false when no
  row has it.
- `startTurn()`: adds the in-flight turn row (run group hidden and open, "Working..." /
  "In progress", the answer hidden) and forgets answered cards.
- `renderTurn(state)`: stamps `state.assistantMessageId` as the turn's `msgId`. With tools,
  shows the run group ("Working..."/"In progress" while running, else "Actions"/"N
  action(s)") and its `steps`, keyed by position: a step line per tool
  (`success`/`error`/`running`, "name: summary", "preparing..." for an unnamed tool), an
  artifact line that opens the artifact, or a [LiteActionCard](LiteActionCard.md) row
  for approval/takeover while running; opens the group for a card and closes it when the
  turn ends. The answer is hidden while empty and running; "Stopped before finishing."
  shows for an aborted turn without error and "Error: <message>" once for an error. The
  markdown is rendered again only when `content` changed, and the steps only when a
  tool's name, status or summary (or `running`) changed.
- `answer(button)`: a card button was pressed: its card stays answered this turn (buttons
  disabled, also after later frames) and `LiteActionCard.answer` sends the choice.
- `scrollToBottom()`: flushes the view, then scrolls `#aiChatMessages` to its end.

## Globals

None.
