# ChromeOverlay layer page

`core/browser/ui/overlay/` (page: `core/browser/overlay/overlay.html`, loaded by ChromeOverlay)

A display-only layer: [OverlayView](OverlayView.md) renders what main pushes,
[OverlayInput](OverlayInput.md) reports interactions; `entry.js` wires both.
The inline `<style>` became `css/overlay-base.css`,
`overlay-favicon.css`, `overlay-url-suggestions.css` and `overlay-menus.css`
(same rules, linked in the original order), after the shared
`core/llm-server/ui/css/tokens.css`, which is the page's only palette. The
shared `core/llm-server/ui/css/luma-components.css` (class rules only) is linked
too, so the notification dock's list (`overlay-notification-dock.css`, see
[NotificationDock](../../../../ui/shell/notifications/NotificationDock.md))
uses the one `.luma-btn`. The page still does not load base.css (its
body padding and background would break the edge-to-edge transparent popup).
`overlay-menus.css` also carries the section label and the two-line row of
[MenuHtml](../../../../ui/shell/overlay/MenuHtml.md) (the persisted tabs quick view).

Globals: reads `window.overlayAPI`, `getSelection`, animation frames.
