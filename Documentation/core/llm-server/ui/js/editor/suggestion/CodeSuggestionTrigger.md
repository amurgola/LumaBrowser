# CodeSuggestionTrigger

`core/llm-server/ui/js/editor/suggestion/CodeSuggestionTrigger.js`

Whether a code editor should ask for a suggestion at the cursor ([SuggestionFeature](SuggestionFeature.md) uses it for the context type `code`). Unlike prose ([SuggestionTrigger](SuggestionTrigger.md)), code is completed on an empty line too.

## Methods

- `CodeSuggestionTrigger.at(text, selectionStart, selectionEnd)` -> `{ before, after }` or `null`. Null for a selection, an empty file, or code after the cursor on its line other than closing brackets, quotes, `;`, `,` and spaces (the closers the editor put there itself).
