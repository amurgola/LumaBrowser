# CodeWorkspace

`core/llm-server/ui/js/code/CodeWorkspace.js`

The shared state of the surface for one folder (its
[CodeEditorLayout](CodeEditorLayout.md) view, client, tree, open files,
snapshots, editor, diff) and the repaint helpers, which write the view's
variables.

## Methods

- `new CodeWorkspace(root, layout, handlers, chatKeepsCacheOn?)`: `chatKeepsCacheOn(modelRef)` goes to the suggestions, which wait while that model holds the docked chat's prompt cache (never, by default).
- `isShowing()`, `uriFor(path)` (`file://` URI under the root so TS/JS see one
  project), `setTitle(text)`, `showPane(name)` (`editor`, `diff`, `image` or `start`), `showStart()` (the start page in the editor's place, worded by [StartText](start/StartText.md) for a folder with files or an empty one), `renderTabs()`, `renderTree()` (a start page that is showing is worded again, so it follows the folder), `updateButtons()`
  (Save / "Save all (n)", Diff live while the active file differs from its
  snapshot), `reset()`, `hideDiff()`; getters `editor`, `monaco`.
- Field `suggestions`: the [CodeSuggestions](CodeSuggestions.md) mounted over the editor once
  [MonacoEditorHost](MonacoEditorHost.md) has created it, following the active file's path.
- Field `editorStatus`: the [EditorStatus](status/EditorStatus.md) (caret, language and problem counts in the
  status bar), attached to the editor at the same moment.
- Field `fileShown`: a function heard each time a file is opened into the editor or shown again
  ([EditorPane](EditorPane.md) calls it; [CodeEditor](CodeEditor.md) points it at its [CodeTools](CodeTools.md)).
