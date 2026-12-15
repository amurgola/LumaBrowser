# EasySetupWizard

`core/llm-server/ui/js/wizard/EasySetupWizard.js`

"Guided setup", the LLM tab's onboarding overlay over the Setup surface. A front door offers Automatic Setup ([AutoSetupFlow](AutoSetupFlow.md)) or the guided steps: use case, speed tolerance, context length ([GuidedSteps](GuidedSteps.md)), the recommendation with one-click install and download ([RecommendStep](RecommendStep.md), [LlmSetupFlow](LlmSetupFlow.md)), and optional image generation ([ImageStep](ImageStep.md)); then straight into chat.

## Methods

- `new EasySetupWizard({ getApi?, nav? })`: `getApi` returns llmDiagAPI (default `window.llmDiagAPI`); `nav` is a navigator-like object for the platform checks.
- `install()`: once, mounts a small view on the "Guided setup" button that `llm-tab.html` writes in `#setupRoot .page-sub` (a compact secondary `.luma-btn.wz-launch` with `res-onclick="res.open"`), whose `open` handler opens the overlay. Legacy injected the button at script load.
- `open()` (fresh [WizardState](WizardState.md)), `close()`, `goChat()` (close, then dispatch `luma-switch-mode` with detail `chat`), `startGuided()`, `render()`, `stepAnswered()`, `answered()` (repaints the footer after a guided answer).
- Drawing: the overlay is one ResonantView (markup `EasySetupWizard.MARKUP`, templates and handlers from [WizardTemplates](WizardTemplates.md)). Its data is `open`, the step dots, the step name, the footer flags and `pane`, a one-entry list drawn with `res-use-by="kind"` (questions, loading, rec, progress, done, error; built by [WizardPanes](WizardPanes.md)). The steps never write HTML.
- `showPane(pane)` puts a pane in the body and returns the live entry; `livePane(key)` returns the pane on screen when its key is `key`, else null (the flows write progress into it, and late results are dropped once the user moved on); `showLoading(texts)` shows a loading pane that [LoadingSteps](LoadingSteps.md) ticks; `paintStages(titles, stage)`, `paintAutoFoot(backShown, action)`, `setCloseDisabled(disabled)`, `setBackLocked(locked)`.
- Context for the step classes: `state`, `overlay`, `timers`, `autoFlow`, `isMac`, `api()`, `root()`, `imageApi()`, `musicOffered()`.
- Speed previews: after a pane settles, [SpeedPreviews](SpeedPreviews.md) starts every `.wz-speed-text[data-speed]` element that is not typing yet (a [SpeedSimulator](../setup/SpeedSimulator.md), an element-level animation the view does not own); a redraw that keeps the element keeps its typing.
- Guided footer: Back hidden on the welcome and image steps and once the LLM is installed, disabled while a run is busy; Next hidden on the action-driven steps 0, 4 and 5, disabled until the step is answered, and labelled "See recommendation" on step 3.

## Collaborators

The launch button is in `llm-tab.html`'s `#setupRoot .page-sub`. Nothing else calls in; legacy exposed `window.LumaWizard = { open, close }`, which no other file read.

## Globals

Reads `window.llmDiagAPI` (default), `navigator`, `window.ResonantJs` (through ResonantView); dispatches `luma-switch-mode` on window. Writes none (legacy wrote `window.LumaWizard`).

## Changes (2026-12-14)

The launch button moved from code into `llm-tab.html` (`.page-sub`, after Refresh). `injectButton()` and the
`MutationObserver` that put it back after a repaint are gone: nothing repaints `.page-sub` any more.

The footer (`.wz-foot`) is hidden on a step that shows neither Back nor Next (the welcome and image steps, a running
Automatic Setup), where it used to be an empty bar under the body.
