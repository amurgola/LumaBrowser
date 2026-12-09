# ReactionHold

`core/llm-server/ui/js/chat/modes/ReactionHold.js`

Holds a conversation's next turn while its chat mode's post-turn reaction runs (a roleplay's world update). From
the end of a reply's stream until the server's `mode:reaction` for it, the page treats the conversation as busy
(`ChatState.busy()`): nothing is sent, regenerated, edited, re-branched or removed against a story still being
written. A message written meanwhile is queued ([PendingMessages](../pending/PendingMessages.md)) and goes out once
the hold ends. Only modes whose page-side definition sets `holdUntilReaction: true` are held.

## Methods

- `afterTurn(conversationId)`: called by [StreamFinisher](../stream/StreamFinisher.md) when a reply's stream ends
  (done or stopped). Holds the conversation when it is the active one and its mode asks for holds.
- `release(conversationId)`: called by [ChatEventRouter](../stream/ChatEventRouter.md) on `mode:reaction`. Ends the
  hold, repaints and sends the next queued message.
- `onOpen(conversationId)`: called by [ConversationView](../conversation/ConversationView.md) after a conversation
  opens. If the mode asks for holds and the conversation is already held, or the server says it is still reacting
  (`api.conv.reacting`), it holds and polls every `POLL_MS` (2 s) until the server says the reaction ended. A host
  without `conv.reacting` counts as not reacting.
- `paint()`: toggles `cm-reaction-held` on the chat root (dims the turn actions, see `chat.css`; the roleplay add-on
  dims its image buttons), refreshes the Send state, the reply box placeholder (`ComposerView.HELD_PLACEHOLDER`)
  and the queue strip.

A hold never outlives `HOLD_MAX_MS` (15 min), so a lost `mode:reaction` cannot lock the conversation for good.

## Why (2026-12-08)

A roleplay reply's world update (stage, casting, summary, character folds, pressure) runs after the reply is shown
and can take minutes. A message, regenerate, edit or delete made during it raced the update: the server waits only
90 s for an earlier reaction, and a page save could land on the wrong timeline point. The user asked that nothing
be possible until the roleplay's actions finish.
