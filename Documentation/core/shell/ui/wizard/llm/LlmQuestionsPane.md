# LlmQuestionsPane

`core/shell/ui/wizard/llm/LlmQuestionsPane.js` (ES module)

The three local-setup questions, revealed one at a time, drawn with the same question groups as the LLM tab's Guided
setup ([GuidedSteps](../../../../llm-server/ui/js/wizard/GuidedSteps.md) `useCaseGroup`, `speedGroup`, `contextGroup`, here with labels).

## Methods

- `new LlmQuestionsPane(wizard, step)`, `pane()`: use, then speed (the speed previews type live through
  [SpeedPreviews](../../../../llm-server/ui/js/wizard/SpeedPreviews.md); timers go through `wizard.addSpeedTimer`), then memory, then "See
  recommendation".

## Globals

None.
