# ContextAssembler

`extensions/text-editor/writing/ContextAssembler.js`

The writing context added to every editor tool call, from what the reading stored; no model call. In order:

1. "What the whole document is about so far": the digest.
2. The current chapter's summaries so far (`How "<title>" has gone so far`), or the last 4 sections when there are no headings.
3. Up to 5 entities named near the cursor (2500 characters before, 800 after): kind, other names, biography, and two passages where they appeared earlier in the text.

Each is clipped to 4000 characters.

## Methods

- `contexts(snapshot, { before, selected, after })` -> `[{ title, text }]`.
- `nearby(text, cursor, snapshot)`: the entities named around the cursor, nearest first.
