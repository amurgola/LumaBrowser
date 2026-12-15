# BoundElement

`ui/shell/app/BoundElement.js`

One element of index.html drawn by a small ResonantJs view over its own markup: the `res-*` attributes written on
the element (and inside it) in the HTML read the values given to `set()`, so a toolbar button or badge follows
data instead of being patched by hand. Used by the toolbar's buttons and badges
([NavButtons](../nav/NavButtons.md), [UrlSecurityBadge](../nav/UrlSecurityBadge.md),
[PopupBlockedBadge](../nav/PopupBlockedBadge.md), [VaultKeyBadge](../vault/VaultKeyBadge.md),
[BookmarkStar](../bookmarks/BookmarkStar.md), [Downloads](../downloads/Downloads.md)), the persisted tabs button
([PersistedTabsMenu](../tabs/PersistedTabsMenu.md)), the maximize button ([WindowControls](../window/WindowControls.md)),
the notification rail ([NotificationDockRail](../notifications/NotificationDockRail.md)) and the AI Activity button
([AiActivityPanel](../activity/AiActivityPanel.md)).

## Methods

- `new BoundElement(id, { doc })`: `id` is the view's host element in index.html.
- `el`: the element, or `null`.
- `set(values)`: writes the values and draws them at once (a caller that measures or anchors to the element sees
  the new look); the first call mounts the view with them as its state, so the element keeps its HTML look until
  then. A replaced element (new markup) is bound again. False when the page has no such element.

## Rules

- An element inside another view's host must not carry its own bindings as a host: the outer view binds the inner
  host element too. Give the inner view a wrapper with a static `res-scope` in the HTML as its host
  (`#tabStripTools` for the persisted tabs button).
- Do not name a variable `state` (it does not resolve by its bare name in an expression).
