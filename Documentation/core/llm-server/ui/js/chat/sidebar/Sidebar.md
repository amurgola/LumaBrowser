# Sidebar

`core/llm-server/ui/js/chat/sidebar/Sidebar.js`

The sidebar's shell: the header strip (search, collapse), New chat with its
mode-tray chevron, the extension mode launcher slot, the search box, the
reactive chats list with the background-conversations toggle under it
(`data-act="background"`, see [ConversationList](ConversationList.md); a
right-click on it opens [BackgroundConversationsMenu](BackgroundConversationsMenu.md)
through `res-oncontextmenu="res.backgroundMenu"`), the
artifacts pane, and the footer (Settings tray with
Advanced / Setup and General, All artifacts, Dashboard, logo).

The whole sidebar is one ResonantView mounted on `els.sidebar`: buttons keep
their `data-act` and bind `res-onclick="res.<act>"`; the host's `expanded` and
`has-new-modes` classes come from `res-style` on the host (`Sidebar.HOST_CLASSES`,
state `sideExpanded`, `sideHasTray`); the collapse title, the search box
(`searchOn`, `searchText`), the tray and Settings chevrons, the mode rows
(`sideModes`, see [SidebarModes](SidebarModes.md)), the conversation rows
(`convRows`, see [ConversationList](ConversationList.md)) and the background
toggle (`backgroundLabel`, `backgroundPressed`) are all state. The artifacts
pane (`els.artsList`) is the slot [ArtifactsSidebar](ArtifactsSidebar.md) mounts
its own view in.

## Methods

- `build()`: mounts the view (templates and handlers from
  [ConversationList](ConversationList.md) and [SidebarModes](SidebarModes.md)),
  finds the artifacts slot, renders the modes, and binds Ctrl/Cmd+K (only
  while the sidebar is on screen, so the Setup view keeps its keystrokes). The
  search box filters as you type; Escape closes it.
- `view`: the mounted ResonantView.
- `applyExpanded()`, `toggle()` (persists through `api.setSidebarCollapsed`),
  `expand()` (search, artifact views and the Settings tray need room).
- `openSearch()`: the search icon and Ctrl+K open the app-wide search palette
  (Shift Shift, `api.palette.toggle`), which finds conversations by meaning plus
  settings, artifacts, tabs and commands; without a palette (the web shim) they
  fall back to `toggleSearch()`. Ctrl+F also opens the palette (the browser's
  find bar only serves web tabs), except inside the code editor, which keeps its
  own find, and does nothing without a palette. `hasPalette()`; the icon's title
  names the shortcuts it offers.
- `toggleSearch()` (the sidebar's own chat filter): leaving either artifacts view first; closing clears the term
  and restores the full list.
- `applySettingsMenu(open)`, `markAllArtifactsOpen(open)` (the All artifacts
  button's pressed look).
- `showConversations(rows)`, `showBackgroundToggle(label, pressed)`,
  `showModes(entries, hasTray)`, `showModesOpen(open)`: state writes for the
  lists and the toggle (draw synchronously where callers read the DOM).
- New chat's icon button carries a muted shortcut hint (`cm-kbd-hint`,
  Ctrl+Shift+N) at the row's right edge, also appended to the title.

## Changes (2026-12-24)

The footer no longer ends with the logo (`.cm-brand`): it added a row of height under Dashboard and nothing else.
