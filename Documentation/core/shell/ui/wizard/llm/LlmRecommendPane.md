# LlmRecommendPane

`core/shell/ui/wizard/llm/LlmRecommendPane.js` (ES module)

The local-setup recommendation, the same card as Guided setup's ([RecommendStep.pane](../../../../llm-server/ui/js/wizard/RecommendStep.md)):
model, quant, download size, context, runtime, why, hardware line, warnings, and an optional Hugging Face URL in the
Advanced fold.

## Methods

- `new LlmRecommendPane(wizard, step)`, `pane()`: a choosing callout while `core.llmServer.recommendModel(answers)`
  runs (once; a failure becomes the error view, "Couldn’t generate a recommendation: ..."). "Download & set up" runs
  `runner.runSetup()`; "Change answers" returns to the questions.
- `pastedUrl()`: the trimmed URL typed into the Advanced box.

## Globals

Reads `window.ipcBridge.invoke`.
