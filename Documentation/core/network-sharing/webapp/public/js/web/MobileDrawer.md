# MobileDrawer

`core/network-sharing/webapp/public/js/web/MobileDrawer.js`

The chat list as a phone drawer. Under 760 px (`NARROW_QUERY`, the breakpoint of
`web-overrides.css`'s phone layer) the sidebar is a fixed drawer over the chat,
never a column beside it: closed it is off the screen to the left, so the chat
has the whole width (the collapsed rail used to keep 55 of a phone's 390 px).
This class makes it behave like a drawer:

- It starts closed on every phone launch, whatever was left last time.
- A button at the top left of the chat opens it.
- A scrim behind it closes it on a tap, and so does the list's own toggle.
- Opening a destination in it closes it.
- The Android app's back button closes it before doing anything else.

Web client only. The desktop Electron tab and wide browser windows keep the
sidebar as it was.

## Methods

- `new MobileDrawer({ chatApi, chatMode, win })`: `chatApi` is the llmDiagAPI shim (its `setSidebarCollapsed`);
  `chatMode` the chat, whose `sidebarExpanded()`, `expandSidebar()` and `collapseSidebar()` are the drawer's open
  state, its open and its close ([ChatMode](../../../../../llm-server/ui/js/chat/ChatMode.md)). Nothing is read from or clicked in the sidebar's
  markup.
- `prepare()`: before the chat mounts. On a narrow screen it stores the sidebar as collapsed, so
  `ChatMode._restoreSidebar` opens it closed. It also publishes `window.LumaHandleBack`.
- `attach(root)`: after the chat mounted into `root` ([PairingGate](PairingGate.md)'s `onMounted`). It inserts
  `<div class="web-drawer-scrim">` right after `.cm-sidebar` and mounts a
  [ResonantView](../../../../../llm-server/ui/js/resonant/ResonantView.md) on it (an empty host whose own
  `res-onclick` is the tap that closes the drawer), which the stylesheet shows only as
  `.cm-sidebar.expanded + .web-drawer-scrim` inside the phone media query (`--scrim`, z-index 999 under the
  drawer's 1000). After the scrim it inserts `<button class="web-drawer-open">` (`OPEN_CLASS`, labelled
  `OPEN_LABEL` for screen readers), a view of its own holding the sidebar toggle's icon (`ChatIcons.panel`) whose
  tap is `openIfClosed()`. It also listens for clicks on the sidebar in the capture phase, so a row whose handler
  stops the click still closes the drawer.
- `openIfClosed()`: on a narrow screen with the drawer closed, opens it through `chatMode.expandSidebar()` and
  returns true; otherwise false (a wide screen has the sidebar's own toggle on screen).
- `closeIfOpen()`: on a narrow screen with the drawer open, closes it through `chatMode.collapseSidebar()` (which
  runs `Sidebar.toggle`, so the chat state and the stored preference stay in step) and returns true; otherwise
  false. `window.LumaHandleBack` calls it.

## Destinations

`DESTINATIONS` close the drawer:

- conversation, task, trigger and artifact rows (`.cm-conv`)
- artifact versions (`[data-ver-id]`)
- chat modes (`[data-mode]`)
- New chat, Setup and Dashboard

Other controls leave it open: search, the New chat and Settings trays, All artifacts, and the in-row controls
in `ROW_CONTROLS` (the row menu `.cm-conv-menu`, which is also the artifact delete button, and version history
`[data-art-hist]`).

## Phone layer (web-overrides.css)

- `.cm-sidebar` is `position: fixed` at the left edge, `min(84vw, 300px)` wide, in both states, so it never takes
  width from the chat. Closed it is moved out by `transform: translateX(-100%)` and, once the slide has ended,
  `visibility: hidden`, so its buttons take no tap and no focus; `.expanded` brings it back. Without
  `prefers-reduced-motion` the move is a slide of `--dur`.
- `.web-drawer-open` shows only as `.cm-sidebar:not(.expanded) ~ .web-drawer-open`: a 36 px button fixed 8 px from
  the top left corner, over the left end of the top bar (z-index 60, under the drawer, its scrim and the full-screen
  artifact panel). `.cm-topbar` starts its title 52 px in to leave it room.

Besides the scrim and the button, the phone layer drops the sidebar footer's composer alignment slack inside the open drawer
(`SidebarFootAlignment` lines the footer up with the composer border, which means nothing for a drawer floating
over the chat; in landscape it took half the drawer's height). It also hides the sidebar's keyboard shortcut
hints, which mean nothing on a touch screen.
