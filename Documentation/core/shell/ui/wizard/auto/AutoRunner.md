# AutoRunner

`core/shell/ui/wizard/auto/AutoRunner.js` (ES module)

Runs the plan through AutoSetup and mirrors the outcome into the guided state.

## Methods

- `run({ resumeFrom })`: `AutoSetup.run(WizardApis.all(), { plan, resumeFrom, priorFile, ...hooks })`, the hooks from
  [WizardPanes.progressHooks](../../../../llm-server/ui/js/wizard/WizardPanes.md) writing into the step's live progress pane (a tick moves the
  bound bar, the pane is not redrawn). Success: model file and name, image and music results, done; the LLM step counts
  as done locally, the image step as resolved (skipped without an image leg). Failure: error (cancel: "Setup canceled.
  Your download progress is saved; try again to resume."), failedStep, sysdeps.

## Globals

None.
