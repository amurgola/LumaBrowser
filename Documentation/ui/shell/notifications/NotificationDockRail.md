# NotificationDockRail

`ui/shell/notifications/NotificationDockRail.js`

The [NotificationDock](NotificationDock.md)'s button in the window's bottom rail (`#notifDockBtn`, `#notifDockCount`, `#notifDockNote`, `#notifDockLive` in `index.html`): says "Notifications" in muted text at rest (no icon: the tab strip and toolbar already have bells), and "3 new" plus what needs attention, in words over a tint, while something is unseen, steps the count once when it goes up, and tells screen readers the new count through a polite live region.

## Methods

- `new NotificationDockRail(doc)`, `present` (the markup is there), `button`.
- `install({ onToggle, onKey })`: the button's click and keydown.
- `update(summary, { open, announce })`: writes `countText` and `note` (empty while the list is open), toggles `has-unseen`, `is-failure`, `is-warning`, `is-open` and `aria-expanded`, and sets the accessible name (`label(summary)`, e.g. "Notifications, 3 new, 1 needs attention"). With `announce` and something unseen it writes that name to the live region and restarts the `is-ticking` step (`TICK_MS`) when the count text changed.
- `say(text)`: reads a line out through the live region (the list's rows live in another document).
- `bounds()`, `railHeight()`.

## Globals

None.
