# UiParts

`core/llm-server/ui/js/templates/UiParts.js`

The markup of each shared `.luma-*` component (`css/luma-components.css`), written once as ResonantJs template
pieces. A view's template is put together from these static functions, so a switch, a badge or a button has
the same structure wherever it is drawn. Fixed words are escaped; bindings are attribute values, never data.
See [Building UI](../../../../../ui/BuildingUi.md).

| Function | Gives |
|---|---|
| `button({ label, labelProp, on, tone, small, attrs, cls, iconHtml })` | `.luma-btn`; `tone` is `primary`, `ghost`, `danger` or `link`; `on` names the view's handler; `attrs` is the body of a `res-attr` object (`'disabled: busy'`); `iconHtml` (trusted inline SVG) goes first, with the words in a `<span>`, or alone when there are none |
| `iconButton({ iconHtml, name, on, attrs, cls })` | `.luma-icon-btn--sq` with `name` as tooltip and accessible name; `iconHtml` is trusted inline SVG |
| `switch(prop, { name, title, on, attrs })` | `.luma-switch` bound two-way to the item's boolean; `title` is its tooltip when it differs from the accessible `name` |
| `check(prop, { label, labelProp, on, attrs })` | `.luma-check` bound two-way, its words beside it |
| `badge(prop, toneExpr, attrs)` | `.luma-badge` showing a property; the tone expression gives `''`, `warn`, `bad` or `muted`; `attrs` an optional `res-attr` body (a tooltip) |
| `dot(toneExpr, titleExpr)` | `.luma-dot`; tone `''`, `ok`, `warn`, `bad` or `busy` |
| `chip(prop)` | `.luma-chip` |
| `progress(percentExpr, { indeterminateExpr, cls, shownExpr })` | `.luma-progress` with its fill's width and `aria-valuenow` following the expression, kept between 0 and 100; with `indeterminateExpr` the bar takes `.indeterminate` while it is true; `cls` adds the surface's own class (the wizards' taller `wz-bar`); with `shownExpr` the bar is drawn only while it is true (a Server Info card whose usage is unknown) |
| `choice({ on, selectedExpr, cls, extra })` | `.luma-choice` option card: the item's `title` in bold and `desc` below, `.sel` while `selectedExpr` is true, a click calls `on`; `extra` is more template markup inside the card (a badge, a sample line) |
| `spinner({ large, cls })` | `.luma-spinner` (cls: the surface's own class) |
| `empty(text, { plain })` | `.luma-empty`, the template to register for `res-empty` |
| `callout(prop, toneExpr)` | `.luma-callout`; tone `''`, `warn` or `bad` |
| `caret({ openExpr, on, name })` | `.luma-caret-btn` that turns with the open state |

A new shared component gets a function here, a test, and a row in this table.
