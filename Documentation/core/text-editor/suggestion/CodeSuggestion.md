# CodeSuggestion

`core/text-editor/suggestion/CodeSuggestion.js`

The code kind of the suggestion tool ([SuggestionTool](SuggestionTool.md), for the context type `code`): the chat messages that ask a model to complete the code at the cursor of a file, and the reading of its reply ([CodeSuggestionText](CodeSuggestionText.md)). The editor contexts follow the tool's prompt through [ContextPrompt](../ContextPrompt.md).

## Methods

- `CodeSuggestion.messages(context, before, after)` -> `[system, user]`. The system message asks for the code that belongs at the cursor, in the file's indentation, naming and style, at most 8 lines, with no fences and none of the code already around the cursor, and `<none>` when nothing sensible belongs there. The user message gives `File:` and `Language:` from the context's `path` and `language` when set, then the code with `<cursor>` marking the cursor; the start is cut to the last 6000 characters and the code after the cursor to 2000, each cut marked with `...`.
- `CodeSuggestion.clean(reply, before, after)` -> the insertable code, or `''`: [CodeSuggestionText](CodeSuggestionText.md)`.clean`.
- `CodeSuggestion.TEMPERATURE`: 0.2.
