# ModalDockApi

`core/llm-server/preload/ModalDockApi.js`

llmDiagAPI section `modalDock`: the app window's bottom rail as a place for the tab's minimised modals.

- `modalDock.set(entries)`: the page's whole list of minimised modals, `[{ id, title }]`
  (`core.modalDock.set`).
- `modalDock.onAction(listener)`: `{ id, action: 'restore' | 'close' }` when a chip, or its cross, is clicked on
  the rail (`core.modalDock.action`). Returns the unsubscribe function.

The page side is [ModalDockClient](../ui/js/modal/ModalDockClient.md), the main side
[MinimizedModals](../../browser/modal-dock/MinimizedModals.md). A page without this section (the web app) offers no
Minimize.
