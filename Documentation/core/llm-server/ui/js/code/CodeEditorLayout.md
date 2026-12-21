# CodeEditorLayout

`core/llm-server/ui/js/code/CodeEditorLayout.js`

The surface's [ResonantView](../resonant/ResonantView.md), laid out as an
IDE's, with no bar across the top:

- `.ce-body`, two columns.
  - `.ce-tree`, the explorer: `.ce-tree-head` (the folder's label `.ce-title`
    and the folder's actions New file, New folder, Refresh) over
    `.ce-tree-list` (the tree's message and keyed rows; it scrolls, and a
    right-click on its empty space opens the folder's menu).
  - `.ce-main`: `.ce-bar` (the tab strip `.ce-tabs`, then the open file's
    actions Diff and Save and the Chat switch of the docked conversation)
    over the editor, diff and image panes.
- `.ce-foot`, the status bar: the path (`.ce-path`: the open file, or the
  folder while none is open) and the status line (`.ce-status`).
- `.ce-menu`, the tree's context menu (a keyed list of `.ce-menu-item`
  buttons in a `display: contents` box).

The six actions are icon buttons ([UiParts](../templates/UiParts.md)
`iconButton`, icons from [CodeIcons](CodeIcons.md)) in `.ce-actions` boxes.
Each one's accessible name is its short label (`New file`, `New folder`,
`Refresh`, `Diff`, `Save`, `Chat`), which is also the tooltip of the first
three; Diff's tooltip is `DIFF_TITLE`, Save's is its label and shortcut
("Save (Ctrl+S)", "Save all (2) (Ctrl+S)"), Chat's is `chatTitle`. A tooltip
written through `res-attr` needs a variable in the same expression: one made
of fixed text alone was not applied over the button's own `title`.

The explorer's header and the tab strip are 52px tall (`--ce-head-h` in
`code-editor.css`), the height of the chat's header row, so with the
conversation docked the three headers end on one line. The mode slider stays
in the page's top-right corner ([ModeToggle](../mode/ModeToggle.md)): docked,
that is the end of the chat's header, whose title stops short of it; with the
chat folded away it is the end of the tab strip, which keeps
`--ce-pill-room` free there. Tabs and icon buttons are 28px tall on that
row's center line, as the slider's buttons are.

Monaco draws inside the editor and diff panes, which carry `res-scope` so the
view never looks inside them; the view only shows one of the three panes
(`shownPane`).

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
- `revealActiveTab()` scrolls the tab strip, which scrolls sideways once the
  tabs outgrow it, so the open file's tab shows.
- Fields `view`, `editorHost`, `diffHost`, `menu` (the menu element, for the
  press-outside check).
