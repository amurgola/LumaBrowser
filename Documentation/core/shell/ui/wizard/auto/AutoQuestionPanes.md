# AutoQuestionPanes

`core/shell/ui/wizard/auto/AutoQuestionPanes.js` (ES module)

Automatic Setup's image and music questions: the shared question panes
([AutoQuestionViews](../../../../llm-server/ui/js/wizard/AutoQuestionViews.md) `imagePane` and `musicPane`), so the cards and copy match the LLM
tab's Automatic Setup.

## Methods

- `image()`: yes or no, then the music question (not on a Mac) or the plan; the hardware line fills the live pane's note
  from `core.llmServer.getWizardHardware` in the background. `music()`: yes or no, then the plan. Each answer drops the
  plan.

## Globals

Reads `window.ipcBridge.invoke`, `navigator.platform` (through the wizard).
