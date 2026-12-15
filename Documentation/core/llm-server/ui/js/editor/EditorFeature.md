# EditorFeature

`core/llm-server/ui/js/editor/EditorFeature.js`

The contract of one feature of a [TextEditor](TextEditor.md) (suggestions, selection actions, history, @mentions, ...). The editor is its surface plus a list of these; each is attached on its own, hears what happens to the text, and reaches the text only through the editor. The app's own features and an add-on's are written the same way. Every hook does nothing by default.

## Methods

- `EditorFeature.ID`: the name the editor knows the feature by (`editor.feature(ID)`, the `features` option).
- `attach(editor)`: keeps `this.editor`; build what the feature shows here (`editor.addRailButton`, `editor.addPanel`). `detach()`.
- `onChange(text, change, before)`: the text changed. `change` is `{ source, label }` for a tool's change or a restore, `{ inputType }` for typing.
- `onInput()`: an edit came through the surface (typed, pasted, undone or put there by a tool), after `onChange`.
- `onKey(event)`: returns true when the key was the feature's; later features and the surface's own handling then do not see it.
- `onSelection(how)` (`'pointer'` or `'keyboard'`), `onScroll()`, `onBlur()`, `onPress()` (a press in the text), `onOutsidePress()`.
- `onClipboard(event, cut)`: returns true when the feature put its own text on the clipboard.
- `onContext()`: the editor's context or capabilities changed.
- `isBusy()`: the feature works on the whole text, which stays locked until it is done. `holdsCursor()`: the feature has something open at the cursor, and nothing else is offered there meanwhile.
- `stop()`: Escape while busy gives up the work and leaves the text as it was. `dismiss()`: whatever the feature shows over the text goes away.
- `contexts()`: extra contexts for the editor's tools, `[{ label, text }]`.
