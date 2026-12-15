# WritingHelpChoice

`core/llm-server/ui/js/wizard/WritingHelpChoice.js`

The "Writing help" switch under a Guided setup recommendation, so the user makes the choice about AI help in the app's text boxes while the model is being picked. [AutoPlanView](AutoPlanView.md) and [RecommendStep](RecommendStep.md) fill it into their pane; [WizardTemplates](WizardTemplates.md)' `wizardWritingHelp` draws it. It saves on change and draws nothing when the editor service cannot be reached.

## Methods

- `WritingHelpChoice.fill(live, setting = new WritingHelpSetting())`: reads the choice through a [WritingHelpSetting](../setup/WritingHelpSetting.md) and, while the pane `live()` returns is still on screen, gives it a `writingHelp` entry whose switch saves when it changes. A save that fails puts the switch back, so it never shows a choice the app did not keep. Draws nothing when the choice cannot be read.
