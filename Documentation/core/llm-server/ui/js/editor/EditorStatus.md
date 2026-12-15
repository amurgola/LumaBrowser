# EditorStatus

`core/llm-server/ui/js/editor/EditorStatus.js`

What a [TextEditor](TextEditor.md) reports it is doing through its `onStatus(status, detail)` listener. A frozen object of strings.

## Values

- `IDLE` (`idle`), `SUGGESTING` (`suggesting`), `SHOWN` (`shown`: a suggestion is showing), `FAILED` (`failed`: the suggestion call failed, with the reason as detail).
- `ASSISTING` (`assisting`), `ASSIST_FAILED` (`assistFailed`): the star.
- `WRITING` (`writing`), `WRITE_FAILED` (`writeFailed`): an @ prompt.
