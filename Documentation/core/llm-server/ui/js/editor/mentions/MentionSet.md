# MentionSet

`core/llm-server/ui/js/editor/mentions/MentionSet.js`

The @mentions in an editor's text: where each `@Label` sits, what it points at (`source`, `kind`, `id`), and the context it brought. Every edit carries the mentions along ([TextDiff](../history/TextDiff.md) hunks); a mention whose `@Label` is no longer intact (a letter deleted, or another word glued to it) is gone, and its context with it.

## Methods

- `MentionSet.restore(stored, text)`: the mentions saved with the draft, kept only where their tag is still in the text.
- `MentionSet.tag(label)` -> `@Label`.
- `list()`, `add(item, start)` -> the mention's key, `setContext(key, text)`.
- `follow(oldText, newText)`: carries the mentions across one edit.
- `contexts()` -> one `{ label: 'The writer mentioned @X', text }` per mentioned item with a context (an item mentioned twice counts once).
- `plainText(text, start, end)`: the range with each mention's `@` removed, for copy and cut.
- `touches(start, end)`: whether the range holds the `@` of a mention.
- `toJSON()` -> `{ format: 1, mentions }`; contexts are not saved (they are fetched again on load).
