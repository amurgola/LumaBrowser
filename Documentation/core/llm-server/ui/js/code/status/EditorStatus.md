# EditorStatus

`core/llm-server/ui/js/code/status/EditorStatus.js`

The right-hand side of the Code surface's status bar: where the caret is
(`Ln 3, Col 10`), the open file's language by Monaco's own name
(`JavaScript`), and how many errors and warnings the open files have
([ProblemList](../panel/ProblemList.md)). It writes the layout's `cursorText`,
`languageText`, `errorCount` and `warningCount`
([CodeEditorLayout](../CodeEditorLayout.md)).

## Methods

- `new EditorStatus(layout, openFiles, onProblems?)`.
- `attach(monaco, editor)`: follows the editor's caret and model and Monaco's
  marker changes, once the editor exists
  ([CodeWorkspace](../CodeWorkspace.md) calls it).
- `refresh()`: reads all three again.
- `problems`: the latest ProblemList rows. `onProblems = listener`: heard with
  the rows on every change ([CodeTools](../CodeTools.md) feeds the Problems
  list from it while the panel is loaded).

With no file open, the caret and the language are empty and take no room.
