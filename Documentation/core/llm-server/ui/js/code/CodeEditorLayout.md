# CodeEditorLayout

`core/llm-server/ui/js/code/CodeEditorLayout.js`

The surface's [ResonantView](../resonant/ResonantView.md), laid out as an
IDE's, with no bar across the top:

- `.ce-body`, two columns.
  - `.ce-tree`, the explorer: `.ce-tree-head` (the folder's label `.ce-title`
    and the folder's actions New file, New folder, Refresh, Search) over one
    of two views (`sideView`): `.ce-tree-list` (the tree's message and keyed
    rows; it scrolls, and a right-click on its empty space opens the folder's
    menu) or `.ce-search`, the place of find in files
    ([SearchView](search/SearchView.md)).
  - `.ce-main`: `.ce-bar` (the tab strip `.ce-tabs`, then Preview, the open
    file's actions Diff and Save, and the Chat switch of the docked
    conversation) over `.ce-work`, a row of `.ce-panes` (the editor, diff and
    image panes) and `.ce-preview`, the place of the live preview
    ([PreviewPane](preview/PreviewPane.md), shown while `previewOpen`), over
    `.ce-panel`, the place of the bottom panel
    ([BottomPanel](panel/BottomPanel.md), shown while `panelOpen`).
- `.ce-foot`, the status bar: the path (`.ce-path`: the open file, or the
  folder while none is open), the status line (`.ce-status`), then what the
  editor knows ([EditorStatus](status/EditorStatus.md)): the open files'
  error and warning counts (`.ce-foot-btn`, a button that opens the Problems
  list; a count takes its color only when it is not zero), the caret's place
  and the file's language (`.ce-foot-item`).
- `.ce-menu`, the tree's context menu (a keyed list of `.ce-menu-item`
  buttons in a `display: contents` box).
- `.ce-quick`, the place of quick open ([QuickOpen](quickopen/QuickOpen.md),
  shown while `quickShown`), laid over the surface only.

The four places (`.ce-search`, `.ce-preview`, `.ce-panel`, `.ce-quick`) carry
`res-scope`: each is the root of another view, drawn there by
[CodeTools](CodeTools.md) the first time its tool is used, and this view only
shows or hides them.

The eight actions are icon buttons ([UiParts](../templates/UiParts.md)
`iconButton`, icons from [CodeIcons](CodeIcons.md)) in `.ce-actions` boxes.
Each one's accessible name is its short label (`New file`, `New folder`,
`Refresh`, `Search`, `Preview`, `Diff`, `Save`, `Chat`), which is also the
tooltip of the first three; Search's and Preview's are `SEARCH_TITLE` and
`PREVIEW_TITLE`, Diff's is `DIFF_TITLE`, Save's is its label and shortcut
("Save (Ctrl+S)", "Save all (2) (Ctrl+S)"), Chat's is `chatTitle`. Search and
Preview are pressed (`active`) while their view shows. Preview sits in a
`.ce-badged` box with a `.ce-badge`: the number of errors in the previewed
page's console (`previewErrors`, empty when none). A tooltip written through
`res-attr` needs a variable in the same expression: one made of fixed text
alone was not applied over the button's own `title`.

The explorer's header and the tab strip are 52px tall (`--ce-head-h` in
`code-editor.css`), the height of the chat's header row, so with the
conversation docked the three headers end on one line. The mode slider stays
in the page's top-right corner ([ModeToggle](../mode/ModeToggle.md)): docked,
that is the end of the chat's header, whose title stops short of it; with the
chat folded away it is the end of the tab strip, which keeps
`--ce-pill-room` free there. Tabs and icon buttons are 28px tall on that
row's center line, as the slider's buttons are.

Monaco draws inside the editor and diff panes, which carry `res-scope` so the
view never looks inside them; the view only shows one of the four panes
(`shownPane`: `editor`, `diff`, `image` or `start`).

The start pane (`.ce-start`) is what shows while no file is open: `startTitle`, `startText`, a New file button
(`res.newFile`) and a Go to file button (`res.quickOpen`, shown while `startHasFiles`). These are the surface's
only labelled buttons, and they sit in the editor's place, not in a bar.

The other parts of the surface write its variables: `titleLabel`,
`titlePath`, `statusText`, `statusKind`, `diffEnabled`, `diffActive`,
`chatActive`, `chatTitle`, `saveLabel`, `saveEnabled`, `treeMessage`,
`treeRows` ([FileTree](FileTree.md)), `tabRows` and `tabsShown`
([EditorTabs](EditorTabs.md)), `shownPane`, `imageSrc`, `imagePath`,
`imageCaption`, `menuOpen`, `menuPlace`, `menuItems` ([TreeMenu](TreeMenu.md)),
`sideView`, `quickShown`, `panelOpen`, `previewOpen`, `previewErrors`
([CodeTools](CodeTools.md)), `cursorText`, `languageText`, `errorCount`,
`warningCount` ([EditorStatus](status/EditorStatus.md)), `startTitle`, `startText`, `startHasFiles`
([CodeWorkspace](CodeWorkspace.md)`.showStart`).
Rows keep `data-path` / `data-type` and tabs `data-path` / `data-close`.

## Methods

- `new CodeEditorLayout(root, handlers)` draws the view into root. `handlers`:
  `newFile`, `newDir`, `refresh`, `search`, `preview`, `diff`, `chat`, `save`, `problems`, `treeClick(row)`,
  `rowMenu(row, event)`, `treeMenu(null, event)` (empty space),
  `tabClick(tab)`, `tabClose(tab, event)`, `menuPick(entry)`.
- `set(values)` writes variables and draws them at once (Monaco and the
  callers measure right after); `state` reads them.
- `revealActiveTab()` scrolls the tab strip, which scrolls sideways once the
  tabs outgrow it, so the open file's tab shows.
- Fields `view`, `editorHost`, `diffHost`, `menu` (the menu element, for the
  press-outside check), and the four places `searchHost`, `previewHost`,
  `panelHost`, `quickHost`.
