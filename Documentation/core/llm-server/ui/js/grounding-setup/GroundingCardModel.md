# GroundingCardModel

`core/llm-server/ui/js/grounding-setup/GroundingCardModel.js`

What the Visual grounding card shows, from the grounding server's view, the desktop-control state, a running download, the busy flag and the last error. [GroundingTemplates](GroundingTemplates.md) draws it.

## Methods

- `pill(view)`: `{ text, tone }` for [CardHead](../setup-ui/CardHead.md): "Not set up", or the server state with tone `ok` (running), `danger` (error) or none.
- `stateLabel(view)`, `STATE_LABEL`: the words for a server state (also read by [SystemStatus](../setup-ui/system/SystemStatus.md)).
- `state({ view, desktop, dl, busy, error })`: every variable the markup reads. A recommended model's row kind is `downloading`, `inUse`, `use` or `download`, and the kind is part of its key so a changed row is drawn from its new template; `inUse` needs a configured view, so a saved path whose files are gone (a moved or deleted models folder) offers `download` or `use` again; downloads are accented only before a model is set up; the buttons are disabled while busy or downloading, Remove also while the server runs.

## Globals

Reads `localStorage` through FoldMemory.
