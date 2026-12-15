# StageCardKind

`extensions/personal-hub/assistant/models/StageCardKind.js`

What a card on the focus screen is. ALL is the order cards are shown in when several wait: break-ins first, the next-task offer last.

## Values

`Interrupt`, `OverdueDelegation`, `Ruling`, `ResurfacedTask`, `Delegation`, `Debrief`, `EndNote`, `NextTask`

## Methods

- `static order(value)`: 0 is shown first; a value outside the list ranks last.
