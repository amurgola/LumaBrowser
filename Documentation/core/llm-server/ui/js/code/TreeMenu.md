# TreeMenu

`core/llm-server/ui/js/code/TreeMenu.js`

The file tree's context menu (`.ce-menu` in the surface view,
[CodeEditorLayout](CodeEditorLayout.md) `menuItems`, `menuOpen`,
`menuPlace`), closed by a pick or any press outside.

## Methods

- `new TreeMenu(layout)`.
- `open(x, y, items)` with `[{ label, run, danger? }]`; `close()`;
  `pick(entry)` (the view's `menuPick` handler) closes and runs the item.
