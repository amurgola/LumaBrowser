# WritingCall

`extensions/text-editor/writing/WritingCall.js`

One background model call for the writing context through the chat surface's side completion: no thinking, 180 s at most, traced as a text editor call. Throws on failure (`error.aborted` when stopped).

## Methods

- `json(chat, call, { name, schema })` -> the parsed object ([ReplyJson](../../../core/text-editor/ReplyJson.md)).
- `text(chat, call)` -> the reply text.
