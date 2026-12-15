# MentionTrigger

`core/llm-server/ui/js/editor/mentions/MentionTrigger.js`

Whether the writer is typing an @mention: an `@` at the start of the text or after a space, followed by what was typed since (spaces allowed, so an @ prompt can be a sentence; a line break or another `@` ends it; 300 characters at most), right before a collapsed cursor (the chat's @ menu rule, so an email address never opens it).

## Methods

- `MentionTrigger.at(text, selectionStart, selectionEnd)` -> `{ start, end, query }` or null.
