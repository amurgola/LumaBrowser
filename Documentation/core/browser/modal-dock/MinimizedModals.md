# MinimizedModals

`core/browser/modal-dock/MinimizedModals.js`

The modals that the app's own pages have minimised to a window's bottom rail (the notification dock). A page reports
its whole list; the rail of the window that holds the page's tab shows one chip per entry
([ModalDockRail](../../../ui/shell/modal-dock/ModalDockRail.md)); a chip brings the tab forward and tells the page to
show the modal again, its cross tells the page to close it. The page owns the modal: main only keeps titles and
passes clicks back.

## Methods

- `new MinimizedModals({ getTabViewManager })`.
- `set(page, entries)`: the page's whole list, `[{ id, title }]`; returns how many were kept. Only an id (at most 64
  characters) and a title (at most 80) are kept, at most 12 entries a page, no doubles, none without an id. Every
  watching rail is told.
- `watch(rail)` -> the chips of that chrome's window, `[{ key, title }]` (`key` is `<page id>:<entry id>`); the
  rail is sent every later change on `core.modalDock.changed`.
- `restore(key)`: switches to the page's tab and sends the page `{ id, action: 'restore' }` on
  `core.modalDock.action`. `close(key)` sends `{ id, action: 'close' }` without switching tabs. Both answer false
  for a key nobody has.

## Lifetimes

- A page's entries go when its webContents is destroyed or navigates (a page that loads again has lost its modals).
- A rail is forgotten when its window's chrome is destroyed.
- Which window an entry belongs to is read when the chips are built (`windowIdOfTab` of the page's tab), so a tab
  dragged to another window takes its chips there at the next change.
