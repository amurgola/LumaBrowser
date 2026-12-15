# ContextPrompt

`core/text-editor/ContextPrompt.js`

The part of every editor tool's system prompt that comes from the editor's contexts, shared by [PlainTextSuggestion](suggestion/PlainTextSuggestion.md), [PlainTextRewrite](rewrite/PlainTextRewrite.md) and [PlainTextAssist](assist/PlainTextAssist.md).

## Methods

- `ContextPrompt.system(toolPrompt, context)` -> the tool's prompt, then (each as its own paragraph, when present) "The editor was opened by: <initiator label>.", the owner's `prompt` under "Instructions from the editor's owner:", and each additional context under its label (or "Context").
