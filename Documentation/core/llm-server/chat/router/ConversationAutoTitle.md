# ConversationAutoTitle

`core/llm-server/chat/router/ConversationAutoTitle.js`

Decides, in the main process, when a conversation gets its AI title: once, after its first completed exchange, whoever started the turn (the chat tab, a terminal session, a delegated sub-conversation, an agent, the desktop handoff). Runs in the background and never touches the turn; the chat pages learn the new title from ChatStore's change event (`ConversationChangeRelay`).

## Methods

- `new ConversationAutoTitle({ chatStore, titles, modeRegistry = ChatModeRegistry.shared, logger = console })`. `titles` is a `TitleGenerator`.
- `afterTurn({ conversationId, titleAtStart })`: called by `ChatTurn` through `TurnStream`'s `onCompleted` after a turn ended normally (never after an error or a Stop). Returns the title job's promise, or null. Never throws.
- `generate(conversationId)`: the `conv.autotitle` IPC. Joins the running job for that conversation, answers `{ success: true, title }` with the current title once a title was decided, and otherwise runs `TitleGenerator#generate` (the old rules) once.

## When a title is asked for

1. Not decided before in this process.
2. The conversation has exactly one assistant message with text and no error: the exchange that just ended is its first. A first reply that failed leaves the next completed one to title.
3. Not hidden (eval runs, the roleplay lab, On Demand).
4. The title did not change during the turn (`titleAtStart`): a name a tool or the user gave while the turn ran (a scheduled-task setup chat renamed to its task) is kept.
5. The mode's descriptor does not say `keepsTitle: true` while the title is something other than "New chat" (the Site API builder names its chat after the site).

A default name a creator set (the first message cut to 60 characters, "New chat", "Code · repo", "From Slack", "Agent: task") does not block the title.

## Why

The title used to be asked for by the chat tab's renderer only after a turn it sent from the landing view, so conversations whose first turn ran anywhere else (Chat with agent, terminal and IDE sessions, delegate_task sub-conversations, the desktop handoff) kept "New chat" or a default name. Deciding at the seam every turn passes through titles all of them once, and the join in `generate` keeps the chat page's and the web client's own `conv.autotitle` call from titling a conversation twice.
