# PlanText

`core/shell/ui/wizard/PlanText.js` (ES module)

Wording for Automatic Setup: plain-English plan summaries and failure fix hints.

## Methods

- `summaryLines(lines, plain)`: drops quant tags and token counts when plain.
- `failureHint(msg, failedStep)`: disk full, interrupted download, out of memory, or (LLM step) runtime install; `''`
  otherwise.

## Globals

None.
