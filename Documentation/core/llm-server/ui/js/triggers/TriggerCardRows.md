# TriggerCardRows

`core/llm-server/ui/js/triggers/TriggerCardRows.js`

The trigger card drawn as one ResonantJs view: `MARKUP`, `TEMPLATES` and
`TRANSFORMS`, and the view state for one trigger and card state: headline (with
fire count when armed), source rows ([TriggerSourceRows](TriggerSourceRows.md)),
the secret entry, status lines ([TriggerStatusLines](TriggerStatusLines.md)), the
action row and composer ([TriggerCardButtons](TriggerCardButtons.md)).

Buttons carry `data-act` (and `data-decision`, `data-version`, `data-url`) for
[TriggerCardActions](TriggerCardActions.md); a button is in the card only while
it applies. Icons are [TriggerIcons](TriggerIcons.md) names drawn by the
`trigCardFace` transform; every text is escaped.

## Methods

- `TriggerCardRows.state(trigger, state, now?)`. The secret box (`secretValue`)
  and the composer text (`composeText`) are left out so a redraw keeps what the
  user typed; [TriggerCard](TriggerCard.md) fills them when the entry opens.
