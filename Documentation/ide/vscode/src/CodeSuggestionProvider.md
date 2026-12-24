# CodeSuggestionProvider

`ide/vscode/src/CodeSuggestionProvider.js`

Inline code suggestions in VS Code's own editors, from LumaBrowser's editor service: once the typing pauses
(`PAUSE_MS`, 350 ms) the code at the cursor is completed by the writing model chosen in LumaBrowser and shown as
ghost text (Tab accepts). It is the same suggestion tool the app's own Code surface uses.

## Rules

- Registered for `file` documents (`register()`, from [LumaExtension](LumaExtension.md)).
- Nothing is asked with `luma.inlineSuggestions` off, or while the session cannot ask
  ([LumaSession](LumaSession.md)`.canAsk`). An offline session is connected without starting the app: typing in a
  file never launches LumaBrowser.
- VS Code cancels the request when the user types on; before the pause is over nothing was sent, after it the app is
  told to stop (`editor-cancel`).

## Methods

- `new CodeSuggestionProvider({ session, editorContext, getSettings })`, `register()`,
  `provideInlineCompletionItems(document, position, context, token)`.

## Not verified

It has not been run inside VS Code, and no real model has answered through it.
