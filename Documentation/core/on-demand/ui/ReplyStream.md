# ReplyStream

`core/on-demand/ui/ReplyStream.js`

One streamed reply, written into its assistant entry of the message log ([Transcript](Transcript.md)).

## Methods

- `new ReplyStream(message, { onScroll, requestFrame })` sets `thinking` (the "Thinking" marker).
- `append(text)`, `rollback(chars)`: markdown re-rendered at most once per frame into the entry's `html`,
  with `{ streaming: true }` so open markdown never shows as raw syntax;
  `finish` renders the final text plainly.
- `addStep(tool, params)` ([StepLabels](StepLabels.md)) pushes a step; `finishStep(tool, ok)` sets the status of
  the oldest running step of that tool: `done`, or `fail` when ok is false. Steps keep their elements.
- `finish({ error, aborted })`: an error replaces the text (escaped, `error` set); an
  empty reply reads "Stopped." or "Done."; running steps become `fail` (aborted
  or error) or `done`.
- `abandon()`: the log was cleared under it; stop writing.
