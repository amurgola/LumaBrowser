# DashboardModal

`core/dashboard/ui/js/tasks/DashboardModal.js`

The Dashboard's single modal (`.db-overlay > .db-modal`) as a ResonantJs
view, in a host element added to the body on first use. The overlay is hidden,
not removed, when closed.

## Methods

- `new DashboardModal(doc)`.
- `open(title, content)`: replaces any open content; the title, Close, and
  `content.mount(body)` into `.db-modal-body` (a bare `res-scope`: the content
  is its own view, anything with `mount(host)` and `unmount()`).
- `close()` unmounts the content; a click on the overlay outside the box also
  closes. `isOpen()`.
