# SavedBadge

`extensions/ui-kit/ui/SavedBadge.js`

Flashes an inline "Saved" badge next to a control after an autosave.

## Methods

- `SavedBadge.flash(anchor, text = 'Saved')`: the first flash puts the static
  badge (`HOST`: `.luma-saved`, check icon, text) right after `anchor` and mounts
  a small ResonantView on it (`text`, `on`; the badge's `is-on` class follows
  `on`). Each flash sets the text, turns it on and off again after `VISIBLE_MS`
  (1.6 s); a new flash restarts the timer. Both changes are drawn at once. The
  badge stays in the DOM so the row never reflows. Does nothing without an
  anchor.

## Globals

Reads `document`.
