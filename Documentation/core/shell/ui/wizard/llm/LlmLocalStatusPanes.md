# LlmLocalStatusPanes

`core/shell/ui/wizard/llm/LlmLocalStatusPanes.js` (ES module)

The local-setup outcome panes, the shared ones: progress, "Local AI is ready" and the error pane.

## Methods

- `progress()` (Cancel stops the LLM download), `done()` ("<model> is linked and running." for an adopted model, else
  "<model> is downloaded and running.", then where chat is), `error()`: Try again returns to the scan (Switcher
  without a recommendation), the recommendation or the questions; "Use a hosted API instead" switches to remote
  Anthropic.

## Globals

None.
