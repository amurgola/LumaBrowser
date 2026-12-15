# AutoSetupFlow

`core/llm-server/ui/js/wizard/AutoSetupFlow.js`

Automatic Local Setup inside Guided setup. `render()` dispatches the view machine (`question`, `question-music`, `plan`, `progress`, `done`, `error`; anything else falls back to the first question) with a three-stage header ([EasySetupWizard](EasySetupWizard.md)`.paintStages`) and the footer through `paintAutoFoot`. `run()` drives [AutoSetup](../setup/AutoSetup.md) over the chat, image, music, placement and system APIs; its phase, bar and sub-line hooks ([WizardPanes](WizardPanes.md)`.progressHooks`) write into the progress pane on screen, so a tick updates the bound values in place.

## Methods

- `render()`; `run()` (paused: PausedView with Resume; failed: error view with any missing system libraries; done: model name and per-leg outcome); `AutoSetupFlow.stageIndex(view)`.

## Globals

None.
