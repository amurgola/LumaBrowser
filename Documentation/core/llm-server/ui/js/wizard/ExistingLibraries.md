# ExistingLibraries

`core/llm-server/ui/js/wizard/ExistingLibraries.js`

`ExistingLibraries.fill(wizard, live, recFor)`: puts an `existing` entry ([WizardPanes](WizardPanes.md)`.existing`) into the pane `live()` returns, listing chat models already on this machine (open as soon as one is found); picking one adopts it through [ImportFlow](ImportFlow.md) with the runtime and context from `recFor()`. Silent on any failure.

## Globals

None.
