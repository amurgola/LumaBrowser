# CodeSuggestionCall

`ide/vscode/src/CodeSuggestionCall.js`

One call of the app's editor service for code at an editor's cursor.

## Methods (static)

- `frame(requestId, about, ideName)` -> the `editor-request` payload: `POST tools/suggestion` with
  `context { contextType: 'code', initiator: { kind: 'ide', id: 'vscode', label }, tools: ['suggestion'], path,
  language }` and `args { before, after }`, cut to the last 8000 and first 3000 characters around the cursor.
- `suggestionOf(body)` -> the code to show from `{ success, data: { suggestion } }`, `''` for a refusal or a blank.

The app decides where nothing is suggested (code after the cursor on its line, a turn in flight, the prompt cache
rule), so every pause may be sent.
