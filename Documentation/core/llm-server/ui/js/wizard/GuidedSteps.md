# GuidedSteps

`core/llm-server/ui/js/wizard/GuidedSteps.js`

The question steps: `welcome` (Automatic or Guided), `useCase`, `speed` (one live typing sim per speed, fastest last) and `context` (sample snippets). Copy and values come from [SetupQuestions](../setup/SetupQuestions.md).

## Methods

- `GuidedSteps.welcome/useCase/speed/context(wizard)`: each shows a `questions` pane ([WizardPanes](WizardPanes.md)) keyed by the step; an answer updates the cards' `selected` flags in place, so the speed previews keep typing.
- `GuidedSteps.useCaseGroup(current, pick, opts)`, `speedGroup(current, pick, opts)` (the speeds reversed, fastest last), `contextGroup(current, pick, opts)` (with sample snippets): one question's card group, shared with the first-run window's local setup ([LlmQuestionsPane](../../../../shell/ui/wizard/llm/LlmQuestionsPane.md)). `pick(value)` runs on a click; `opts` may add a `label` and `help` (Guided setup shows neither).

## Globals

None.
