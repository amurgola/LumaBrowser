# CodeWorkspace

`core/llm-server/ui/js/code/CodeWorkspace.js`

The shared state of the surface for one folder (its
[CodeEditorLayout](CodeEditorLayout.md) view, client, tree, open files,
snapshots, editor, diff) and the repaint helpers, which write the view's
variables.

## Methods

- `new CodeWorkspace(root, layout, handlers, chatKeepsCacheOn?)`: `chatKeepsCacheOn(modelRef)` goes to the suggestions, which wait while that model holds the docked chat's prompt cache (never, by default).
- `isShowing()`, `uriFor(path)` (`file://` URI under the root so TS/JS see one
  project), `setTitle(text)`, `showPane(name)` (`editor`, `diff` or `image`), `renderTabs()`, `renderTree()`, `updateButtons()`
  (Save / "Save all (n)", Diff live while the active file differs from its
  snapshot), `reset()`, `hideDiff()`; getters `editor`, `monaco`.
- Field `suggestions`: the [CodeSuggestions](CodeSuggestions.md) mounted over the editor once
  [MonacoEditorHost](MonacoEditorHost.md) has created it, following the active file's path.
