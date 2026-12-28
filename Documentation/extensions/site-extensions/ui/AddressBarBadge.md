# AddressBarBadge

`extensions/site-extensions/ui/AddressBarBadge.js`

The badge in the address bar's badge slot: the visual sign that the page in front of the user is being changed.

- `new AddressBarBadge(host, onOpen)`: `host` is this add-on's wrapper in the shell's `url-bar-badge` slot. The
  button (`#ext-sext-badge`, classes `icon-btn url-bar-badge`, sprite icon `#i-code`) is hidden until something
  runs.
- `update(overview)`: shown while at least one of the page's extensions is in `activeIds`. Its title and
  accessible name come from [PanelText](PanelText.md)`.badge`; `data-tone="warn"` while a running one has a
  stored error (the shell's style turns it to the warning colour).
- A click calls `onOpen` (the renderer toggles the panel).

In the toolbar a `title` is shown as the app's own hover label, not the system tooltip.
