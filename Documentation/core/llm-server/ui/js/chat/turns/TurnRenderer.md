# TurnRenderer

`core/llm-server/ui/js/chat/turns/TurnRenderer.js`

Renders one message as a turn element. A message the app wrote to the model in the
user's place (a user row with provider `background-task`, a background task's results)
goes to [TaskNoticeView](TaskNoticeView.md); any other user turn to
[UserTurnView](UserTurnView.md); an assistant turn is the reasoning pane, tool
chain, sub-agent cards, the markdown body (the choices fence cut out), its
artifacts, reply chips (newest settled turn without an error only), the
[ErrorCard](ErrorCard.md) with a runtime fix, and the static action row and token
strip.

An assistant turn is a [TurnView](TurnView.md) on its `.cm-turn.assistant` element
(`data-msg-id`, and `data-streaming="1"` while it is the live message). Its markup is
each part's `MARKUP` in order, every part present and hidden while it has nothing to
show; its variables are the parts' models, its handlers the parts' handlers. A
settled body is `bodyHtml` (sanitised markdown); the live body is the `liveAnswer`
stream that [StreamView](../stream/StreamView.md) binds on the turn view.

## Methods

- `render(message)`: the turn element, drawn and ready to insert.
- `TurnRenderer.markup(live)`, `TurnRenderer.TEMPLATES`.
- `applyModeExtras(turnEl, message)`: the active mode's `renderTurnExtras` hook
  (also for user turns); a throwing hook never breaks rendering.
