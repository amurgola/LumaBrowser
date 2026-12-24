# WritingActions

`extensions/text-editor/writing/WritingActions.js`

What the writing assistant adds to an editor's selection menu, through the `selectionActions` member of the editor's feature contract ([EditorFeatureRegistry](../../../core/text-editor/EditorFeatureRegistry.md)). Each action is a brief the app's rewrite tool follows on the selected passage.

- Any text: **Shorten** (the same in fewer words, options that cut by different amounts), **Expand** (more detail that stays true to the text and its context, at most about twice the length), **Change tone** (three options: more formal, warmer, more direct, each named in its note).
- One of the writer's documents the assistant has read: also the check, **Check against the story** for a story and **Check against the rest** for a CV or any other text ([DocumentKinds](DocumentKinds.md)`.check`). It compares the passage with the writing context that rides every tool call (the digest, the chapter so far, the nearby characters with their biographies and earlier passages; [ContextAssembler](ContextAssembler.md)) and answers with the passage corrected and a note naming what it contradicted, or with its `empty` message ("Nothing here contradicts the story so far."). It has `think: true`.

## Methods

- `WritingActions.for(kindId = null)` -> `[{ id, label, working, instruction, empty?, think? }]`: the three general actions, and the check when `kindId` names the document's kind.
- `WritingActions.CHECK_ID` (`'check'`).

## Measured (2026-12-23, Qwen3.8-27B on Basalt)

`node tmp/text-editor-probe/stack.js http://127.0.0.1:8080` saves a three-section story, lets the assistant read it (7.9 s), and runs the menu through `/api/editor`. With reasoning off the check caught a stated contradiction (eye colour) but missed an implied one (a one-handed smith gripping "with both hands") in every run; with the model's own reasoning it caught both in each run, in 4 to 12 s, which is why the check sets `think`. A clean passage got the `empty` message.
