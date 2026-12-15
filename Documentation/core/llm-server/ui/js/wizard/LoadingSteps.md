# LoadingSteps

`core/llm-server/ui/js/wizard/LoadingSteps.js`

`LoadingSteps.start(livePane, stepMs?)`: ticks the loading pane ([WizardPanes](WizardPanes.md)`.loading`) forward every 1.8 s while a single-call IPC (plan, recommend, catalog) runs; the last step stays lit. `livePane()` returns the loading pane while it is on screen; the tick changes the step entries' state in place. Returns the interval id for [WizardTimers](WizardTimers.md).

## Globals

None.
