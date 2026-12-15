# MusicDefaultsCard

`core/llm-server/ui/js/music-setup/MusicDefaultsCard.js`

The Music Defaults card: enable, default model, seed (blank = random), max song length (default 300 s) and idle unload. Any field change saves all of them; gated with a pointer at the missing step. A view: the fields are its variables, the head badge goes through [CardHead](../setup-ui/CardHead.md).

## Methods

- `paint()`; `settled()`.
- `MusicDefaultsCard.MARKUP` the card's template (`#musicEnabledChk`, `#musicModelSel`, `#musicSeedInp`, `#musicMaxDurInp`, `#musicUnloadSel`, the gate note); `MusicDefaultsCard.state(view, installed, gate)` its variables (a saved choice no option offers shows the first option, as a select does).

## Globals

None.
