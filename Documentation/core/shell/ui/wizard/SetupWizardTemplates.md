# SetupWizardTemplates

`core/shell/ui/wizard/SetupWizardTemplates.js` (ES module)

The first-run wizard's own markup for [WizardFrame](WizardFrame.md): the modal frame and the parts only this window
has. The step panes themselves are the shared
[WizardTemplates](../../../../llm-server/ui/js/wizard/WizardTemplates.md), registered beside these, so a step's
choice cards, questions, recommendation, progress, done and error panes look the same as in the LLM tab's Guided setup.

## Members

- `FRAME`: the sidebar (brand, `#setupWizardSteps`), `#setupWizardBody` and the footer (`#setupWizardProgress`,
  `#setupWizardSkipBtn`, `#setupWizardBackBtn`, `#setupWizardNextBtn`). `index.html` holds only the empty `#setupWizard`.
- `STEP`: a rail row `{ key, number, label, cls }`.
- `PANEL`: one step's body `{ key, title, desc, cards, sections, pane }`; `desc` is trusted constant HTML; `cards` are
  shared choice cards in `.setup-wizard__card-grid`; `sections` are drawn by kind (`setupSection:<kind>`); `pane` is a
  shared pane.
- Sections: `FEATURES` (`setupExtRow` rows with a switch bound to `on`), `WEBHOOK` (`#setupWebhook`,
  `#setupWebhookTest`), `REMOTE` (`#setupLlmEndpoint`, `#setupLlmKey`, `#setupLlmModel` with its options,
  `#setupLlmFetch`), `SUMMARY` (`setupSummaryRow` rows, the `#setupAutoUpdate` switch bound to `autoUpdate`, the
  callout, `#setupDoneStatus`). Each form has a `STATUS` line (`statusText`, `statusTone`: ok, err or info).
- `TEMPLATES`: the shared templates plus these. `HANDLERS`: the shared handlers plus `press` (a form's own button
  calls the entry's `onPress`; typing calls its `run`).

The remote and webhook forms stay as this window's markup rather than FieldForm: they keep the shell look, their ids
(read by tests and the finisher) and their live per-keystroke validation of Continue.

## Globals

None.
