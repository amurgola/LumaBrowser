# CodeEditorLayout

`core/llm-server/ui/js/code/CodeEditorLayout.js`

The surface's [ResonantView](../resonant/ResonantView.md): `.ce-head` (title
and path, status line, New file, New folder, Refresh, Diff, Chat, Save, all
[UiParts](../templates/UiParts.md) buttons) and `.ce-body` (the tree's
message and keyed rows beside the tab strip, the editor, diff and image
panes), and the tree's context menu (`.ce-menu`, a keyed list of
`.ce-menu-item` buttons in a `display: contents` box). Monaco draws inside
the editor and diff panes, which carry `res-scope` so the view never looks
inside them; the view only shows one of the three panes (`shownPane`).

The other parts of the surface write its variables: `titleLabel`,
`titlePath`, `statusText`, `statusKind`, `diffEnabled`, `diffActive`,
`chatActive`, `chatTitle`, `saveLabel`, `saveEnabled`, `treeMessage`,
`treeRows` ([FileTree](FileTree.md)), `tabRows` and `tabsShown`
([EditorTabs](EditorTabs.md)), `shownPane`, `imageSrc`, `imagePath`,
`imageCaption`, `menuOpen`, `menuPlace`, `menuItems` ([TreeMenu](TreeMenu.md)).
Rows keep `data-path` / `data-type` and tabs `data-path` / `data-close`.

## Methods

- `new CodeEditorLayout(root, handlers)` draws the view into root. `handlers`:
  `newFile`, `newDir`, `refresh`, `diff`, `chat`, `save`, `treeClick(row)`,
  `rowMenu(row, event)`, `treeMenu(null, event)` (empty space),
  `tabClick(tab)`, `tabClose(tab, event)`, `menuPick(entry)`.
- `set(values)` writes variables and draws them at once (Monaco and the
  callers measure right after); `state` reads them.
- Fields `view`, `editorHost`, `diffHost`, `menu` (the menu element, for the
  press-outside check).
