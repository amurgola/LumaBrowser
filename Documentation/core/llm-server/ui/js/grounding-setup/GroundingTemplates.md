# GroundingTemplates

`core/llm-server/ui/js/grounding-setup/GroundingTemplates.js`

Markup and templates of the Visual grounding card, drawn by [GroundingSetupCard](GroundingSetupCard.md)'s ResonantView with the values [GroundingCardModel](GroundingCardModel.md) decides. Before a model is set up, the recommended downloads (accented) sit above the buttons and the GGUF picker is the next step. Once one is set up, the server buttons stay in view and the other recommended models plus "Choose a GGUF..." fold behind "Change vision model" (`data-fold-key="grounding.change"`, remembered by [FoldMemory](../setup/FoldMemory.md), open while a download runs).

## Members

- `MARKUP`: intro, status lines (`setupKv` from [SetupTemplates](../setup-ui/SetupTemplates.md)), the Problem callout, the recommended list (`recommended`), the button row (`actions`), the fold (`foldRecommended`, `foldActions`, `foldOpen`), the idle note, and the desktop-control opt-in (`desktopShown`, `desktopEnabled`).
- `TEMPLATES`: the key and value pieces, `groundingRec:<kind>` (`download`, `use`, `inUse`, `downloading`) and `groundingAction:<kind>` (`pick`, `start`, `stop`, `clear`).
- `recommended(listName)`: the recommended list bound to `listName`.

The hooks the palette and tests use stay on the buttons: `data-g-dl`, `data-g-use`, `data-g-cancel`, `data-g-pick`, `data-g-start`, `data-g-stop`, `data-g-clear`, `data-g-desktop`. Only one `data-g-pick` exists at a time.

## Globals

None.
