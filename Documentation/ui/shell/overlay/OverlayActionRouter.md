# OverlayActionRouter

`ui/shell/overlay/OverlayActionRouter.js`

Routes overlay clicks and hovers to the permission prompt, the save-password bubble (`layer: 'vault'`), the site-setup island (`layer: 'setup'`), the notification dock's list (`layer: 'notif'`) or the open popup (suggestions, folder, context/gear menu, downloads list, zoom popup).

## Methods

- `install()`, `handleAction(payload)`, `handleHover(payload)`.
- Site-setup actions: every action from the `setup` layer goes to `siteSetup.handleAction(payload)` ([SiteSetupIsland](../site-setup/SiteSetupIsland.md)); without that dep they are dropped.
- Popup menu actions: `popupMenu.runAction(payload.action, secondary)`, where `secondary` is true for a right-click (`payload.button === RIGHT_BUTTON`), so a menu opened with a `secondaryMap` can answer it differently ([PopupMenu](PopupMenu.md)).
- Notification dock actions: `notif-minimise` -> `log.hide()`; `notif-clear` -> `log.clear()`; `notif-run` -> `log.runAction(payload.id)` (an entry's button). Hovers from that layer are ignored (only the 'popup' layer's hover moves a cursor).

Actions of the `auth` layer (the HTTP sign-in prompt's unlock button) go to `httpAuth.handleAction(payload)`
([HttpAuthPrompt](../http-auth/HttpAuthPrompt.md)).

## Globals

Reads `window.chromeOverlayAPI.onAction`, `onHover`.
