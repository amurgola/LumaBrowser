# OverlayActionRouter

`ui/shell/overlay/OverlayActionRouter.js`

Routes overlay clicks and hovers to the permission prompt, the save-password bubble (`layer: 'vault'`), the notification dock's list (`layer: 'notif'`) or the open popup (suggestions, folder, context/gear menu, downloads list).

## Methods

- `install()`, `handleAction(payload)`, `handleHover(payload)`.
- Notification dock actions: `notif-minimise` -> `log.hide()`; `notif-clear` -> `log.clear()`; `notif-run` -> `log.runAction(payload.id)` (an entry's button). Hovers from that layer are ignored (only the 'popup' layer's hover moves a cursor).

## Globals

Reads `window.chromeOverlayAPI.onAction`, `onHover`.
