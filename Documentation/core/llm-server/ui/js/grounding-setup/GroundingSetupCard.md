# GroundingSetupCard

`core/llm-server/ui/js/grounding-setup/GroundingSetupCard.js`

The "Visual grounding" card of the LLM tab settings. Drives the managed grounding server (a small vision model on its own llama-server that finds elements on screenshots for the locate tool and desktop control): model and server state, recommended downloads with progress, a GGUF picker, Start now, Stop server, Remove, and the "Allow desktop control" opt-in.

## Methods

- `new GroundingSetupCard({ getApi? })`: `getApi` returns llmDiagAPI; the card uses `.grounding` (`getView`, `desktopState`, `setDesktopEnabled`, `downloadRecommended`, `cancelDownload`, `setModel`, `pickModel`, `start`, `stop`, `onEvent`).
- `start()`: returns false without the grounding API; otherwise subscribes to download events, refreshes, and re-polls every 5 s while the page is visible. `stop()` ends the polling, and the card's buttons do nothing after it.
- `refresh()`, `render()`: the first render mounts a ResonantView on `#groundingBody` ([GroundingTemplates](GroundingTemplates.md) with [GroundingCardModel](GroundingCardModel.md) values); later ones set fresh values, so a download's progress rewrites only its line. The pill is written through [CardHead](../setup-ui/CardHead.md). A `{ success: false }` result that is not a cancel shows as the card's Problem.
- `settled()`: the page shows every write made so far (tests).

## Globals

Reads `window.llmDiagAPI` (default), `document.hidden`. Writes none.
