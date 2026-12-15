# WizardTemplates

`core/llm-server/ui/js/wizard/WizardTemplates.js`

The step panes both onboarding wizards draw: the LLM tab's Guided setup ([EasySetupWizard](EasySetupWizard.md)) and the
shell's first-run wizard ([SetupWizard](../../../../shell/ui/wizard/SetupWizard.md)). Each is a ResonantJs template
over a pane built by [WizardPanes](WizardPanes.md); both wizards register `TEMPLATES` and `HANDLERS` in their views,
so the same step has the same markup, words and behaviour in either window. The cards, buttons, callouts and
progress bars are the shared `.luma-*` components ([UiParts](../templates/UiParts.md)); the `wz-*` classes lay them
out, styled by `css/setup.css` in the LLM tab and inside `.setup-wizard` by `ui/shell/css/setup-wizard.css`.

## Templates

A body draws its one pane with `res-use="pane" res-use-by="kind"`:

| Name | Pane (`kind`) |
|---|---|
| `pane` | questions: hero title and lead (or a plain lead), a callout, a "More info" fold (trusted constant HTML), models already on disk, groups of choice cards or speed previews, a note, actions |
| `pane:loading` | the spinner over the planner's step list (`done`, `on`, waiting) |
| `pane:rec` | a recommendation or plan card: head, name, quant, meta lines (`warn` tone), reasons, hardware, warnings, the image-checkpoint select, the advanced fold (search and URL), models on disk, storage line, Writing help switch, actions |
| `pane:progress` | phase, the bar (`fraction` 0..1, null for indeterminate; `bar: false` hides it), sub-line, actions |
| `pane:done` | check mark, title, text, lines (`warn` tone), actions |
| `pane:error` | the message callout, a hint, the apt line with its copy button, unmapped libraries, actions |

The pieces: `wizardAction` (a `.luma-btn` whose `cls` carries tone and layout classes), `wizardChoice` (a
`.luma-choice` card with badge, sample and extra line), `wizardGroup` and `wizardGroup:speed`, `wizardSpeed`,
`wizardExisting` and `wizardExistingRow`, `wizardLoadingStep`, `wizardMeta`, `wizardLine`, `wizardCallout`,
`wizardImageChoice`, `wizardAdvanced`, `wizardStorage`, `wizardWritingHelp`, `wizardSearch`, `wizardSearchRow`,
`wizardQuant`, `wizardSearchPick`, `wizardDoneLine` and `wizardDoneLine:warn`.

## Handlers

Every clickable entry carries what it does, so the handlers are generic: `act` runs `entry.run(entry, event)` (a
click, or a change of a select or switch), `key` runs `entry.onKey` (Enter in the search box), `toggle` runs
`entry.onToggle` (the MLX switch), `copy` runs `entry.onCopy` (the apt line's copy button).

## Globals

None.
