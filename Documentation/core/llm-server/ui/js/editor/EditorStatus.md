# EditorStatus

`core/llm-server/ui/js/editor/EditorStatus.js`

What a [TextEditor](TextEditor.md) reports it is doing through its `onStatus(status, detail)` listener. A frozen object of strings.

## Values

- `IDLE` (`idle`), `SUGGESTING` (`suggesting`), `SHOWN` (`shown`: a suggestion is showing), `FAILED` (`failed`: the suggestion call failed, with the reason as detail).
- `ASSISTING` (`assisting`), `ASSIST_FAILED` (`assistFailed`): the star.
- `WRITING` (`writing`), `WRITE_FAILED` (`writeFailed`): an @ prompt.

## A class (2026-12-24)

The values are static fields of `class EditorStatus` (they were a frozen object). The names and strings are the same.
The page of the IDE plugins bundles the editor with [ModuleScriptBundler](../../../chat/ModuleScriptBundler.md), which
takes only modules that export a default class.
