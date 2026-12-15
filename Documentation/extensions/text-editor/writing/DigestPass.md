# DigestPass

`extensions/text-editor/writing/DigestPass.js`

The broad strokes of the whole document from its section summaries. A long document is summarised in batches of 24000 characters, then the batch summaries are summarised again.

## Methods

- `messages(kind, summaries, part)`: `part` asks for the summary of one stretch rather than the whole.
- `lines(summaries)`, `batches(summaries)`, `digest(reply)` (3000 characters at most).
