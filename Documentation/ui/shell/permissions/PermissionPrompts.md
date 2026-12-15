# PermissionPrompts

`ui/shell/permissions/PermissionPrompts.js`

Camera / microphone / notification prompts (notifications get Allow / Block, media Allow once / Always allow / Block) in the overlay's 'perm' layer, anchored under the address bar, only for the active tab; answers go back through `permissionPromptAPI.respond`.

## Methods

- `install()`, `current()`, `render()`, `handleAction(payload)`, `size`.
- `PermissionPrompts.surface(p)`: the prompt as a `permission` surface (title, what is asked, buttons), see [OverlayUi](../../../core/browser/ui/overlay/OverlayUi.md). Its style is `css/overlay-prompts.css` in the overlay page.

## Globals

Reads `window.permissionPromptAPI`, `window.chromeOverlayAPI`.
