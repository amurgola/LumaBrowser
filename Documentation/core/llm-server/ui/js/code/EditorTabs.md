# EditorTabs

`core/llm-server/ui/js/code/EditorTabs.js`

The tab strip as rows of the surface view ([CodeEditorLayout](CodeEditorLayout.md)
`tabRows`, keyed by path): name, unsaved dot, close button. After drawing them
it has the layout scroll the open file's tab into the strip
(`revealActiveTab`). The tabs' box is hidden when nothing is open; the strip
itself stays, since it also holds the editor's icon buttons.

## Methods

- `EditorTabs.render(layout, openFiles)`.
