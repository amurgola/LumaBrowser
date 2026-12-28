# PanelView

`extensions/site-extensions/ui/PanelView.js`

The Site Extensions panel as one ResonantView over [panel.html](../panel.md).

## Methods

- `new PanelView(root, { create, reload, setEnabled, openMenu })`.
- `render(overview)`: `overview` is what `ext.site-extensions.overview` answers. Writes the head's count and
  status ([PanelText](PanelText.md)), the site, whether the page is stale, the empty state, and the two lists.

## A row (template `sextRow`)

- A dot: green "Running on this page"; red "Its script reported an error" (switched on, with a stored error);
  plain for "Switched off" and "Runs when you visit its site".
- The name, a `CSS` and a `JS` badge for the code it has, its switch (`setEnabled(id, enabled)`), a more button
  (`openMenu(anchor, row)`).
- Its site (in the Other sites list only), its description, its error (what its script threw on a page, or
  "Not applied: ..." when code saved in the editor could not be stored).
- A click on the row shows or hides its code (`.sext-code-css`, `.sext-code-js`). Clicks on the switch, the more
  button and the code stay there. Which rows are open is kept across a redraw.

Rows are keyed by extension id, so a redraw keeps their elements.
