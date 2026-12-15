# ArtifactsSidebar

`core/llm-server/ui/js/chat/sidebar/ArtifactsSidebar.js`

The sidebar's two artifact views sharing one pane: the open conversation's
artifacts (the top-bar Artifacts button, which only shows when there are some)
and every chain saved on the device (All artifacts), with version history,
open, jump-to-conversation and delete.

## Methods

- `applyMode()`: shows the chats list or the artifacts pane.
- `toggleScoped()`, `toggleAll()`: a second click returns to the chats list.
- `returnToChats()`, `repaintIfShowing()`.
- `applyButtons()`: tells the top bar ([MainColumn](../main/MainColumn.md)
  `markArtifactsOpen`) and the sidebar ([Sidebar](Sidebar.md)
  `markAllArtifactsOpen`) which list is open; the buttons are theirs.
- `refreshTopbarCount()`: gives the top bar the open conversation's count
  (`showArtifactsCount`, which hides the button at zero) and leaves a
  now-empty scoped view.
- `renderScoped()`, `renderAll()` (the store's total size in the header).

## Drawing

One ResonantJs view mounted in the artifacts slot (`.cm-arts-list`) on the first
draw: `MARKUP` (scope header, rows, empty line), `ROW` (`artRow`, one per chain
by id: latest version, a "vN ▾" badge beside the title when there are several,
and in the global view the owning conversation or "Not in a conversation" plus
the chain's size) and `VERSIONS` (the history rows, newest first, or a "Loading…"
/ "No history." line). A redraw changes only what changed and keeps a row's open,
loaded history.

Clicks are the view's handlers, each given the row or version clicked: a row
opens its artifact in the panel (`openArtifact`), the conversation link opens
that conversation (`openConversation`), the version badge toggles a lazily
loaded history (`toggleHistory`), the trash confirms (naming every version) and
deletes the chain (`deleteArtifact`), a version row opens that version
(`openVersion`). The buttons inside a row stop their click so the row does not
open too. `data-art-hist`, `data-art-conv`, `data-art-del` and `data-ver-id` stay
on the elements: the web app's phone drawer
([MobileDrawer](../../../../../network-sharing/webapp/public/js/web/MobileDrawer.md))
and the tests select them.

- `ArtifactsSidebar.versions(versions)`: the history rows.
- `ArtifactsSidebar.bytes(n)`: the one byte ladder with `'0 B'` for zero.
