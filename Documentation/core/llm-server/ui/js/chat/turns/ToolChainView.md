# ToolChainView

`core/llm-server/ui/js/chat/turns/ToolChainView.js`

An agentic run as one collapsible unit: a header ("Validating code…" while
running, "Ran N steps · M failed" once settled) over connector-linked step
cards in their own scroller (auto-followed while running), and the browser-tab
card outside it. Consecutive steps the loop ran as one batch (stamped `_batch`
by [ToolEventReducer](../stream/ToolEventReducer.md)) share a row: a small
header ([ToolLabels](ToolLabels.md)`.batchLabel` while running, "Ran N
together" after) over their cards side by side. Open while running, collapsed once settled unless the user
toggled it, or unless a step in `KEPT_OPEN` succeeded (`create_scheduled_task`: it made something that outlives the
chat, and a submitted setup form runs it with no approval card, so its card stays on screen). Approval cards (Allow once / Allow for this run / Decline, all
equally easy; a tool in a grant family says what the grant covers, e.g.
"Allow desktop control for this run", or "for this chat" when `grantScope` is
`'chat'`) answer `api.approvalRespond`; takeover cards (I did it, continue /
Skip this step) answer `api.takeoverRespond`. A settled file step opens the file
read-only ("view file"). Each step shows its status at the right: a spinner
while running, a quiet check when done, and the word "Failed" with an alert icon
on an error (the chain and sub-agent heads use the same alert icon).

## Methods

The chain is part of a turn's [TurnView](TurnView.md): `MARKUP` is the head and a
`.cm-chain-steps` list of `chainGroups` rows drawn by kind (a step card, an approval
or takeover card with its answer buttons, a batch row with nested steps), then the
[TabPreviewCard](TabPreviewCard.md). Each step keeps its row (and so its element
and spinner) across redraws, keyed by the step object; a live step's detail (an
assembling call's target and byte count, a running tool's progress from
[ToolCardText](ToolCardText.md)`.progress`) is just a variable of its row.

## Methods

- `model(message)`: the chain's variables, or a hidden chain without tools.
- `signature(message)`: each step's tool, status, placeholder flag and batch size.
- `follow(turn, message)`: keeps the steps scrolled to the newest while running, when the signature changed.
- `handlers(message, turn)`: `toggleChain`, `answerWait` (approval and takeover answers; the card
  shows the answer at once and is not answered twice), `viewFile`, and the tab card's `openTab`.
