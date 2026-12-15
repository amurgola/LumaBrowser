# WizardFrame

`core/shell/ui/wizard/WizardFrame.js` (ES module)

The first-run wizard's frame as one ResonantJs view over `#setupWizard`: the step rail, the current step's panel and
the footer. The [wizard](SetupWizard.md) and its steps write the view's data; nothing here decides what a step shows.
Markup and templates: [SetupWizardTemplates](SetupWizardTemplates.md).

## Methods

- `new WizardFrame(frameEl, { back, next, skip, addTimer })`: `frameEl` is `.setup-wizard`; `back`, `next`, `skip` run
  on the footer buttons; `addTimer(id)` keeps a speed preview's interval with the wizard's other timers.
- `mount()`: draws the frame into the page's empty `#setupWizard` (`index.html` holds only the modal and that element).
- `element(id)`: an element inside the frame (`setupWizardBody`, `setupWizardNextBtn`, ...).
- `showSteps(steps, currentIndex)`: the rail; steps before the current one are done.
- `showPanel(panel)`: shows `{ key, title, desc, cards, sections, pane }` and returns it as the view holds it, so a later
  write reaches the page. A panel with the same key redraws in place (the fade plays only on a step change). Starts the
  speed previews' typing ([SpeedPreviews](../../../../llm-server/ui/js/wizard/SpeedPreviews.md)) once it is drawn.
- `livePanel(stepId)`: the panel on screen when it belongs to that step, else null.
- `setFooter(values)`: `progressText`, `backHidden`, `backDisabled`, `nextLabel`, `nextDisabled`, `skipHidden`,
  `skipLabel`, `locked` (disables all three buttons while Finish applies). `footer()`: the current values.
- `resetTyping()`: after the wizard cleared its timers, every preview starts again.
- `settled()`, `flush()`: wait for, or draw now, the waiting writes (the wizard flushes its first paint).

## Globals

None.
