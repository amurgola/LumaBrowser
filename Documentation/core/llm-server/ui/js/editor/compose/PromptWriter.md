# PromptWriter

`core/llm-server/ui/js/editor/compose/PromptWriter.js`

The @ prompt feature of a [TextEditor](../TextEditor.md) (`ID` `prompt`): when the writer types "@" and words that match no mention, then Enter, the words go to the `compose` tool with the text before and after them. The text is locked with the working rim lit while the model looks things up and writes; the answer replaces the "@" and the instruction as one undoable change labelled "Wrote from @...". Escape stops it and leaves the prompt as it was. The mentions feature's menu ([MentionsFeature](../mentions/MentionsFeature.md)) offers a prompt and starts it. An [EditorFeature](../EditorFeature.md).

## Methods

- `PromptWriter.ID`, `TOOL` (`'compose'`).
- `attach(editor)`, `detach()`, `isBusy()`.
- `isOffered()`: the editor offers the `compose` tool.
- `isWorking()`, `stop()`.
- `write(trigger)`: `trigger` is the @ menu's `{ query, start, end }`.
