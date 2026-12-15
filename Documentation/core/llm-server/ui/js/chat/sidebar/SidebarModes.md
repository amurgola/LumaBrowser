# SidebarModes

`core/llm-server/ui/js/chat/sidebar/SidebarModes.js`

The sidebar's extension chat-mode launcher: landing modes (Code, Game,
Roleplay...) in a tray under New chat that unfolds only on demand (open, the lit
row and the sunken tray panel form one rounded block, so the modes read as its
contents and not as more top-level rows), then the
always-visible utility rows (`launcher: 'sidebar'`, such as Chat with agent).
Hidden modes (system-owned conversations) are never offered.

## Methods

- `list(where)`: `'landing'` or `'sidebar'` modes from `chatExt.list()`.
- `render()`: no-op until the registry loaded; builds the entries (a `tray`
  entry holding the landing modes first, then the utility rows) and hands them to
  `sidebar.showModes`. Clicking a row starts that mode
  ([ModeLauncher](../modes/ModeLauncher.md)).
- `applyActive()`: highlights the active conversation's mode, folds the tray
  once anything is open, mirrors the open state on the chevron and New-chat row
  (`sidebar.showModesOpen`).
- `handlers()`: `startMode`.
- `SidebarModes.row(mode, sub)`: a row's state (`key`, `kind: 'mode'`, `id`,
  `label`, `title`, `sub`, `active`, `logo`, `icon`). An `icon` counts only when
  it is real SVG markup, else the label's initial shows in the collapsed rail.

## Templates

`MARKUP` is the `.cm-side-modes` list (`res-use-by="kind"`), so the tray and the
rows stay its direct children and `:empty` still hides it. `TEMPLATES`:
`sideEntry` (a row), `sideEntry:tray` (the `.cm-side-new-modes` tray with its
nested `sideMode` rows). `TRANSFORMS.modeIcon` passes SVG through and escapes
an initial.
