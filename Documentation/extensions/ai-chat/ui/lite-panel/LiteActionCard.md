# LiteActionCard

`extensions/ai-chat/ui/lite-panel/LiteActionCard.js`

The side panel's interactive cards as step rows (`aiStep:card` in
[LitePanelTemplates](LitePanelTemplates.md)): the approval card ("Approve this?": Allow
once / Allow for this run / Decline) and the takeover card ("Needs you": I did it,
continue / Skip this step), on the same IPC the LLM tab's cards use.

## Methods

- `LiteActionCard.row(tool, index, answered)`: `{ key: 'step-<index>', kind: 'card', index,
  title, detail, buttons }`; the detail is the tool's `detail` (or name) for an approval,
  `params.reason` (or `TAKEOVER_FALLBACK`) for a takeover, cut to `DETAIL_MAX` (200).
  Each button is `{ label, tone ('primary' for the first), disabled: answered, choice }`
  with `choice` `approval:once|run|reject` or `takeover:continue|skip`.
- `LiteActionCard.answer(api, choice)`: `api.chat.approvalRespond(decision)` or
  `api.chat.takeoverRespond(decision)`; a failure is swallowed (the router reports it).

## Globals

None.
