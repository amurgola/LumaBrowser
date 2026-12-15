# AutoStatusPanes

`core/shell/ui/wizard/auto/AutoStatusPanes.js` (ES module)

Automatic Setup's outcome panes, the shared ones from [WizardPanes](../../../../llm-server/ui/js/wizard/WizardPanes.md).

## Methods

- `progress()`: Cancel ("Canceling…" while it stops both downloads).
- `done()`: [AutoResultViews.donePane](../../../../llm-server/ui/js/wizard/AutoResultViews.md) ("Local AI is ready", the image and music results)
  plus "Click Continue, then Finish setup, and you will land right in the chat."
- `error()`: the error, a fix hint ([PlanText](../PlanText.md)) or the system-library command with Copy and "Check
  again", "Fix and retry" (resumes from a failed image or music leg), "Choose a smaller setup" (the guided local
  questions), "Chat without images" (drops the image and music legs and runs again).

## Globals

Reads `navigator.clipboard` (through the shared copy handler).
