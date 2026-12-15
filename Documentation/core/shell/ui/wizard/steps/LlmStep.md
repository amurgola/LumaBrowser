# LlmStep

`core/shell/ui/wizard/steps/LlmStep.js` (ES module)

The LLM step: Local AI, Anthropic and OpenAI-compatible cards (shared `.luma-choice`), then the remote form section or
the local setup's shared pane. The Switcher's "Your models" step is the same step (`SWITCH_DESC`).

## Methods

- `enter()`: reads the saved remote provider once (unless a key was typed; `managedByCore` entries never pre-fill; a
  saved key reopens remote mode), then repaints unless a local install is busy or past the questions.
- `render()`: hides the cards while a local install is in progress, done or failed; dispatches `llm.local.view` to
  [LlmExistingPane](../llm/LlmExistingPane.md), [LlmQuestionsPane](../llm/LlmQuestionsPane.md),
  [LlmRecommendPane](../llm/LlmRecommendPane.md) or [LlmLocalStatusPanes](../llm/LlmLocalStatusPanes.md); remote mode
  shows [LlmRemotePane](../llm/LlmRemotePane.md). Switching remote type resets the endpoint and models. The speed
  previews' typing stops when another view replaces the questions.
- `pastedUrl()`: the Hugging Face URL typed into the recommendation's Advanced box.
- `runner` ([LlmLocalRunner](../llm/LlmLocalRunner.md)).

## Globals

Reads `window.ipcBridge.getProviderConfigs`.
