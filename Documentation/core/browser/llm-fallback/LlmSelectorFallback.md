# LlmSelectorFallback

`core/browser/llm-fallback/LlmSelectorFallback.js`

Connects an automation server (cdp-driver, selenium-driver) to the selector fallback:
[LlmFallbackService](../LlmFallbackService.md) and
[LlmFallbackOrchestrator](../LlmFallbackOrchestrator.md)
(accessibility match, resolution cache, validated LLM attempts).

## Methods

- `LlmSelectorFallback.createService(context)` -> a new LlmFallbackService with
  `context.llm` and `context.browser.getTabManager()`. Null without `context.llm`
  or a tab manager.
- `LlmSelectorFallback.resolveDescription(service, tabId, description, action = 'find', failedSelector = null)`
  -> the resolved CSS selector or null. Never throws, so a fallback failure cannot
  break a protocol reply. The retry action is a passthrough: only the orchestrator's
  validation is wanted.
