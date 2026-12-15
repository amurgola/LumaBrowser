# AgentRunCards

`core/llm-server/ui/js/chat/turns/AgentRunCards.js`

Sub-agent cards: when a tool delegates to a named agent, its thinking, steps and
answer stream into a collapsible card above the main answer, open while it works
and collapsed when it finishes (unless toggled). The cards are rows of the turn's
[TurnView](TurnView.md) (`agentRuns`, template `agentRun` with nested `agentStep`
rows), keyed by run, so a card keeps its element and the spinner never restarts;
the answer text is written through
[HtmlPatcher](../../dom/HtmlPatcher.md) after each draw, so its settled blocks keep
their nodes and only the changed tail is rebuilt (and finished code fences come
from the [CodeHighlighter](../../markdown/CodeHighlighter.md) cache). A run with a `conversationId` (a delegated
sub-conversation) shows an "Open conversation" link in its header; clicking it
dispatches window `luma-open-conversation` `{ conversationId }` (opened by
[ChatSubscriptions](../ChatSubscriptions.md)) without toggling the card.

## Methods

- `AgentRunCards.MARKUP`, `AgentRunCards.TEMPLATES`: the box in the turn's markup and its row templates.
- `AgentRunCards.model(message)`: `{ agentRuns }`, one row per run (label, icon, open, running, thinking,
  steps, error, `conversationId`).
- `AgentRunCards.handlers(message, turn)`: `toggleAgent` (ignores clicks on the Open link),
  `toggleAgentThink`, `openAgentConversation`. A toggle is kept on the run (`_open`, `_thinkOpen`).
- `AgentRunCards.place(turn, message)`: after a draw, patches each card's answer (markdown, or the pulse while
  it has none) and keeps a thinking card scrolled to its end. Skipped while the answer is unchanged.
