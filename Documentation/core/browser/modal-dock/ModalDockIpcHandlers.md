# ModalDockIpcHandlers

`core/browser/modal-dock/ModalDockIpcHandlers.js`

IPC for [MinimizedModals](MinimizedModals.md). It only routes and checks the sender.

| Channel | Who may call | Does |
|---|---|---|
| `core.modalDock.set` | one of the app's own pages (`TabViewManager.isInternalSender`) | `modals.set(sender, entries)` |
| `core.modalDock.list` | a window's browser chrome (`isChromeSender`) | `modals.watch(sender)` |
| `core.modalDock.restore` | the chrome | `modals.restore(key)` |
| `core.modalDock.close` | the chrome | `modals.close(key)` |

A refused call answers null, also before the first window exists. Main sends `core.modalDock.changed` to the
chrome and `core.modalDock.action` to the page.

Registered by [CoreIpcRegistrar](../../../app/ipc/CoreIpcRegistrar.md) with the other page and chrome surfaces.

## Methods

- `new ModalDockIpcHandlers({ modals, getTabViewManager, ipc? })`, `register()`.
