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

## Changes (2026-12-24, counts and groups)

Asked for by the owner: a count on "Chat with agent", and Scheduled Task, Trigger and Site API (the things that build
something which then runs on its own or on call) together, with New chat left on its own.

- A mode row shows the mode's `badge` (`.cm-side-badge`, a quiet pill at the row's right edge, hidden in the rail).
- `utilityEntries(modes)`: the sidebar modes as entries: the ones that stand alone first, each a row, then one folding
  entry per `group` a mode names (`groupEntry`). A group of one is no group: its mode stays a plain row.
- A group (`sideEntry:group`, `.cm-side-group[data-group]`) is the same row-and-tray as New chat and Settings: a row
  with a chevron and the modes on a sunken panel under it. `GROUPS` names the known groups (`automations`:
  "Automations"); an unknown id shows as itself.
- The groups the user left open are remembered in the page's localStorage (`OPEN_KEY`). A group opens by itself when
  one of its modes becomes the active one, and can then be folded; folded with an active mode inside, its row is lit.
  In the rail the row widens the sidebar and opens the group.
- `new SidebarModes(ctx, storage?)`.
