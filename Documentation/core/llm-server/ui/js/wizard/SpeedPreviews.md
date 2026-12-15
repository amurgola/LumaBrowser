# SpeedPreviews

`core/llm-server/ui/js/wizard/SpeedPreviews.js`

Starts the live typing in each speed preview a wizard pane shows (the `.wz-speed-text[data-speed]` boxes
[WizardTemplates](WizardTemplates.md) draws), once per box: a redraw that keeps a box keeps its typing. The typing is
an element animation the view does not own ([SpeedSimulator](../setup/SpeedSimulator.md)). Used by
[EasySetupWizard](EasySetupWizard.md) and the first-run window's [WizardFrame](../../../../shell/ui/wizard/WizardFrame.md).

## Methods

- `new SpeedPreviews(addTimer)`: `addTimer(id)` keeps each interval so the wizard clears it with its other timers.
- `startIn(root)`: starts every box under `root` that is not typing yet.
- `reset()`: after the wizard cleared its timers, every box starts again on the next `startIn`.

## Globals

None.
