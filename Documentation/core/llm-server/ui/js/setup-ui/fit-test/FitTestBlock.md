# FitTestBlock

`core/llm-server/ui/js/setup-ui/fit-test/FitTestBlock.js`

What the fit-test block on one model row shows ([FitTestView](FitTestView.md) draws it): the Run or Re-run button
(disabled while another model is testing), the live progress, the chat-server, error and runtime notes, and the
measured table as header and body rows of cells. Columns follow the KV modes the run measured; a failed
combination spans three cells; "Use" marks the combination the Start defaults hold as "in use".

## Methods

- `new FitTestBlock(state, defaults)`: the [FitTestState](FitTestState.md) and a getter for the last defaults.
- `data(path)`: the block's view values.
- `KV_COLUMN_LABELS`, `CHAT_SERVER_NOTES`, `VRAM_TIPS`, `RAM_TIP`.

## Globals

None.
