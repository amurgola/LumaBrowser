# ModalDockRail

`ui/shell/modal-dock/ModalDockRail.js`

The minimised modals on the window's bottom rail: a view over `#modalDock` in `index.html`, which sits to the right
of the Notifications button inside the notification dock. One chip per modal that a page of this window minimised
(the list is main's, [MinimizedModals](../../../core/browser/modal-dock/MinimizedModals.md)).

- The chip's title (`.modal-dock-open`) asks main to restore the modal: `core.modalDock.restore` with the chip's
  key. Main brings the page's tab forward and the page shows the modal again.
- The cross (`.modal-dock-x`) asks main to close it: `core.modalDock.close`.
- The list is read once (`core.modalDock.list`, which also subscribes this window) and then follows
  `core.modalDock.changed`. Chips are keyed, so one that stays keeps its element.

The chips carry no hover tooltip (the chrome uses none); each button has an `aria-label` ("Show <title> again",
"Close <title>"). A long title is cut with an ellipsis at 220 px.

## Methods

- `new ModalDockRail({ doc?, ipc? })`: `ipc` is `window.ipcBridge`.
- `install()`: draws and follows. Does nothing on a page without `#modalDock` or without the bridge.
- `settled()`: the view has drawn.

## Styles

`.modal-dock*` in `ui/shell/css/notification-dock.css`, on tokens only.
