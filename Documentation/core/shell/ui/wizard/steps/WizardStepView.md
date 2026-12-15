# WizardStepView

`core/shell/ui/wizard/steps/WizardStepView.js` (ES module)

Base of the first-run wizard's step views. A step's `render()` hands its panel (title, description, choice cards, this window's sections and one shared wizard pane) to the [frame](../WizardFrame.md); the frame's view draws it.

## Methods

- `new <Step>(wizard)`; `static ID`: the step id, also the panel's key.
- `enter()`: the step became current or the wizard re-rendered (default: `render()`).
- `render()`: shows the step's panel (throws "<Class> must implement render()" in the base).
- `livePane(key)`: the shared pane on screen when this step is current and its pane has that key, else null. Progress
  hooks and late answers (hardware line, storage line, existing models) write into it, so a tick updates one value.
- `liveSection(key)`: the same for one of this window's sections (remote form, webhook, features, summary).
- Protected: `_state`, `_show({ title, desc, cards, sections, pane })` (returns the live panel), `_livePanel()`,
  `_isCurrent(stepId)`.

## Globals

None.
