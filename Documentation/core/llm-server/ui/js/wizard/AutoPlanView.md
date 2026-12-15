# AutoPlanView

`core/llm-server/ui/js/wizard/AutoPlanView.js`

Automatic Setup's plan screen: calls `planAutoSetup({ wantImage, wantMusic })` once, then shows the picked chat model, the download line, the planner's reasons, the detected hardware, the image-checkpoint choice (a select drawn from [WizardPanes](WizardPanes.md)`.imageChoice`, one scan per plan, undoable through `basePlan`), models already on disk, the storage line, the [Writing help](WritingHelpChoice.md) switch, "Set it up" and "Customize instead".

## Methods

- `AutoPlanView.render(wizard)`: the loading pane while the plan is asked for, then the `rec` pane keyed `autoPlan`; the image choice, models on disk, storage line and Writing help switch are filled into that pane as they arrive (only while it is still on screen).
- `AutoPlanView.pane(plan, { hw, plain?, summary?, extraMeta?, actions? })`: the plan as a `rec` pane ([WizardPanes](WizardPanes.md)`.rec`): tier head (or "Picked for your hardware"), name, quant (hidden when `plain`), the download line, reasons and hardware. The first-run window's Automatic step draws its plan with the same pane.
- `AutoPlanView.useImage(autoState, found)`: applies a found image checkpoint to the plan (or undoes it through `basePlan`).
- The download line moved to `WizardPanes.downloadLine(plan)`.

## Globals

None.
