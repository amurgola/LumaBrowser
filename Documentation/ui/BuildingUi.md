# Building UI

How every piece of LumaBrowser UI is built: data in a view's variables, markup in ResonantJs templates, the
look in the shared `.luma-*` classes. Read this before adding or changing UI. The look itself (color, type,
spacing, what a notice or a badge may be) is in [DesignSystem](DesignSystem.md); the framework's own reference
is `~/WebstormProjects/ResonantJs/aiagent.md` and [resonant.js](../core/llm-server/ui/resonant.md).

## The rule

UI is drawn through ResonantJs. A view holds data, its markup binds to that data with `res-*` attributes, and a
change to the data is the only way the page changes.

- No `innerHTML` built from data, no `map().join('')` of row strings, no `Dom.el` or
  `createElement` trees for things that show data, no functions that return HTML strings for someone else to
  assign. Static markup assigned once (a view's own `markup`) is fine: it is a template.
- No reading values back out of the DOM (`input.value`, `dataset.id`, `closest('[data-id]')`). The value is in
  the view's data, and a handler is given the item it belongs to.
- No hand patching (`classList.toggle`, `textContent =`, `style.display =`, `disabled =`) of things a binding
  can express. Write the data; `res-style`, `res-display` and `res-attr` follow it.
- No repainting a whole card or list on a refresh. Give the list the new records (each with a `key`) and the
  rows that did not change keep their elements, focus and hover.

What stays outside Resonant is listed under [Where it does not apply](#where-it-does-not-apply).

## The pieces

| Piece | File | What it is |
|---|---|---|
| View | [ResonantView](../core/llm-server/ui/js/resonant/ResonantView.md) | One piece of UI: markup, templates, state, handlers, on an instance of its own |
| Component markup | [UiParts](../core/llm-server/ui/js/templates/UiParts.md) | The markup of each `.luma-*` component as a template piece: button, switch, check, badge, dot, chip, progress, spinner, empty state, callout, caret |
| Shared templates | [UiTemplates](../core/llm-server/ui/js/templates/UiTemplates.md) | Registered on every view: `badge`, `chip`, `action`, `menuItem`, `keyValue`, `stat` |
| Typed forms | [FieldForm](../core/llm-server/ui/js/forms/FieldForm.md), [FieldTemplates](../core/llm-server/ui/js/forms/FieldTemplates.md) | A form from a list of typed fields: `field`, `field:number`, `field:bool`, `field:select`, `field:textarea`, `field:secret` |
| Runtime | [ResonantRuntime](../core/llm-server/ui/js/resonant/ResonantRuntime.md) | The module door to the vendored framework |

All of them live under `core/llm-server/ui/js/` and can be imported from every page: the LLM tab and the
Dashboard (`/llm-ui/js/...`), the shell window and bundled extension renderers (relative path), Dashboard
widget files (relative path into core, resolved by the page's import map), `luma:` pages (`llm-ui/js/...` on
their own host), and classic-script add-ons (`await import('/llm-ui/js/...')`). The page must load
`resonant.js` as a classic script before its module entry.

## A view

```js
import ResonantView from '<...>/core/llm-server/ui/js/resonant/ResonantView.js';
import UiParts from '<...>/core/llm-server/ui/js/templates/UiParts.js';

export default class ApiKeysList {
  static MARKUP = '<div class="gs-item-list" res="keys" res-use="keyRow" res-empty="noKeys" res-container></div>'
    + UiParts.button({ label: 'New key', on: 'create', attrs: 'disabled: busy' });

  static ROW = '<div class="gs-item-row">'
    + '<span class="gs-item-title" res-prop="name"></span>'
    + '<span class="gs-item-meta" res-prop="createdText"></span>'
    + '<span res-prop="badges" res-use="badge"></span>'
    + UiParts.switch('enabled', { name: 'Enabled', on: 'toggle' })
    + UiParts.button({ label: 'Revoke', on: 'revoke', tone: 'danger', small: true })
    + '</div>';

  constructor(api) {
    this._api = api;
    this._view = new ResonantView({
      markup: ApiKeysList.MARKUP,
      templates: { keyRow: ApiKeysList.ROW, noKeys: UiParts.empty('No keys yet. Create one to connect a client.') },
      state: { busy: false, keys: [] },
      handlers: {
        create: () => this._create(),
        toggle: (key) => this._api.setEnabled(key.id, key.enabled),
        revoke: (key) => this._revoke(key),
      },
    });
  }

  mount(host) {
    this._view.mount(host);
    return this.refresh();
  }

  async refresh() {
    const records = await this._api.list();
    this._view.set({ keys: records.map((record) => ApiKeysList._row(record)) });
  }

  // The row a record is drawn from: every property the template reads, already worded.
  static _row(record) {
    return {
      key: record.id,
      id: record.id,
      name: record.name,
      createdText: TimeText.ago(record.createdAt),
      enabled: record.enabled === true,
      badges: record.expired ? [{ label: 'Expired', tone: 'warn' }] : [],
    };
  }
}
```

What this shows, and what every view does:

- **Markup is a static string** on the class, put together from `UiParts` and plain elements with the
  existing CSS classes. It never contains data. A pane whose markup is already written in a page's HTML
  (the Settings rows in `index.html`) gets its `res` attributes there, and its view is made without `markup`.
- **A list is its own box.** `res-container` beside `res` and `res-use` draws the rows (and the empty state)
  inside the element, so `:first-child`, `:empty`, `gap` and scrolling work as the CSS expects. Without it the
  element is a hidden template and the rows are appended to its parent, which is only right for a list that
  shares its parent with nothing else.
- **Rows are view models.** A private `_row(record)` turns a record into exactly what the template reads:
  text already formatted, booleans already decided, lists (`badges`, `actions`) already built. Templates hold
  no logic beyond small conditions.
- **Every row has a unique `key`.** With it, giving the list fresh objects (`view.set({ keys: [...] })`)
  keeps each row's element and rewrites only what differs. Without it every refresh rebuilds every row.
- **Every property a template reads exists on every row**, even when empty (`''`, `null`, `[]`). A bare name
  the item lacks is an error; `item.name` reads as undefined.
- **Handlers get the item**, then the event: `revoke: (key, event) => ...`. A handler outside a list gets
  `null`. A bound control with a handler on the same event writes its value first, so `toggle` reads
  `key.enabled` already changed.
- **State is written, never the DOM**: `view.state.busy = true`, `view.state.keys.push(row)`,
  `row.name = 'x'`, `view.set({ ... })`. Read the page in a test after `await view.settled()`.

## Bindings

| Attribute | Use |
|---|---|
| `res="name"` | Text of a variable; on an input, two-way. On a list element: one row per entry. `res="object.value"` binds one value of an object. |
| `res-container` | On a list element with `res-use`: the rows are drawn inside it. Use it on every top-level list. |
| `res-prop="name"` | A property of the row's item or of the object above. Two-way on `input`, `select`, `textarea`. `res-prop=""` is the entry itself (a list of strings). |
| `res-use="tpl"` / `res-use-by="prop"` | Draw rows from a registered template; with `res-use-by` each item takes `tpl:<value of prop>` when one is registered, so a list of mixed kinds needs no `if`. |
| `res-empty="tpl"` | The template shown while the list is empty, top-level or nested. Make it with `UiParts.empty(sentence)`. |
| `res-include="tpl"` | Another registered template in this place, filled from the same item. |
| `res-display="expr"` | Shown while the expression is true. Hidden is `display: none`; shown has no inline display, so the element's own CSS applies. |
| `res-style="expr"` | The expression's string is the element's extra classes (`"active ? 'is-on' : ''"`). |
| `res-attr="{ name: expr }"` | Attributes: `title`, `disabled`, `href`, `src`, `aria-*`, `data-*`, `style`. `null`, `undefined`, `false` take one off. `indeterminate`, `checked`, `selected` and `value` are written to the property too. |
| `res-options="name"` | A select's options from `[{ value, label }]`; `disabled: true` greys one out, `title` is its tooltip, and an entry `{ label, options: [...] }` is a group. |
| `res-format="name"` | The value through a transform of the view (`transforms: { name: (value, item) => html }`). The only place HTML from data is written; escape inside it. |
| `res-html` | Write the value as HTML. Only for HTML that is already trusted and sanitised (rendered markdown, an icon). |
| `res-on<event>="res.name"` | Call the view's handler. Covers click, dblclick, auxclick, contextmenu, input, change, submit, paste, key*, focus, blur, mouse* (enter, leave, over, out, move, down, up), pointer*, drag*, drop, wheel, scroll, load, error, toggle, animationend, transitionend. |

Expressions are small: names, member access, calls, literals, `?:`, `&&`, `||`, `??`, comparisons,
arithmetic, template literals. No assignment, `new`, regular expression literals or spread (pages with a
strict Content Security Policy read expressions without `eval`, and shared templates must work there). In a
row a bare name is the item's property, then a variable of the view; `item` is the item.
Do not call `array.filter(...)` on view data inside an expression; decide such things in `_row`.

Three rules about where a binding looks:

- **The host element is part of the view.** `res`, `res-display`, `res-style` and `res-attr` on the element a
  view is mounted on are applied (a list's element still has to be inside the host).
- **A view inside another view is its own.** The outer view never fills, shows or hides markup inside the
  inner view's host, even when both have a variable of the same name. The inner host element itself is shared,
  so the outer markup can carry `res-display` on the slot it gives away.
- **Inside `res="lock.idle"` or an object binding, names are that object's.** `res-attr="{ disabled: !lock.set }"`
  and `res-attr="{ disabled: !set }"` both read the `lock` object.

A nested list (`res-prop="items"`) always names a row template with `res-use`; its own inner markup is not a
row template.

## Shared components

Use the piece when one exists; do not write the component's markup again.

- **Button:** `UiParts.button({ label | labelProp | labelVar, on, tone, small, attrs })`, with `id`, `title`, `data`,
  `display` and `style` for its hooks. Never edit the returned markup with `replace`. One `primary` per view.
- **Icon button:** `UiParts.iconButton({ iconHtml, name, on })`.
- **Switch / checkbox:** `UiParts.switch(prop, { name, on })`, `UiParts.check(prop, { label, on })`.
- **Badge / dot / chip:** `UiParts.badge(prop, toneExpr)`, `UiParts.dot(toneExpr, titleExpr)`,
  `UiParts.chip(prop)`; for a row with several, a list on the row (`badges: [{ label, tone }]`) drawn with
  `res-prop="badges" res-use="badge"`.
- **Row actions that vary per row:** `actions: [{ id, label, tone, title, disabled }]` drawn with
  `res-prop="actions" res-use="action"`; the view's `action` handler gets the entry. Fixed actions are plain
  `UiParts.button` in the row template.
- **Menu:** entries `[{ id, label, danger, disabled } | { kind: 'sep' }]` drawn with
  `res-use="menuItem" res-use-by="kind"`; the view's `menu` handler gets the entry.
- **Progress / spinner / callout / caret / empty state:** `UiParts.progress(percentExpr)`,
  `UiParts.spinner()`, `UiParts.callout(prop, toneExpr)`, `UiParts.caret({ openExpr, on })`,
  `UiParts.empty(sentence)`.
- **Key and value rows, stats:** `res-use="keyValue"` over `[{ label, value }]`, `res-use="stat"` over
  `[{ value, label }]`.
- **Dropdown:** a native `<select>` filled with `res-options`. The opened list (themed, with a filter box on long
  lists) comes from [SelectMenu](../core/llm-server/ui/js/select/SelectMenu.md), which every document installs once;
  a view does nothing for it.
- **A form of typed fields:** [FieldForm](../core/llm-server/ui/js/forms/FieldForm.md). A new kind of field
  is one more `field:<type>` template in FieldTemplates, never a renderer of its own.

### Adding a shared piece

A shape that two places show is one template. When the piece you need is not above:

1. If it is a `.luma-*` component, add a function to `UiParts` (markup pieces) or a template to
   `UiTemplates` (drawn from a list of entries), with a test beside the existing ones and a line in its doc.
2. If it is specific to a feature but used by several of its views (a runtime row, a tool step, a download
   row), put it in one `<Feature>Templates.js` class in that feature's folder and register it in each view's
   `templates`.
3. Only a shape a single view shows lives on that view's class.

## Where it does not apply

These keep their own drawing; wrap them in a view and bind what is around them.

- Editors and terminals: Monaco, xterm, the text editor's caret and mirror layers.
- Canvases and SVG drawings: the region painter, pixel art, video, the Hub's graph.
- Third-party layout: the Dashboard's GridStack grid.
- Rendered documents: chat answer bodies (streamed through `resonant.stream` with `HtmlPatcher`, settled
  bodies are sanitised markdown HTML written with `res-html`), artifact and export documents, `data:` pages
  built in the main process.
- The native mobile app.

Drag and drop, context menus and pointer work are not exceptions: bind them with `res-ondragstart`,
`res-ondrop`, `res-oncontextmenu`, `res-onpointerdown`.

## Review checklist

- No markup built from data; no DOM reads for values; no hand patching of what a binding covers.
- Rows have a `key` and every property their template reads.
- Components come from `UiParts` / `UiTemplates` / `FieldForm`; no second copy of a component's markup.
- A shape used twice is one template in the right place (shared, feature, view).
- Expressions keep to the small language above.
- The view has a jsdom test, and the surface was seen running.
- The view's doc and `Documentation/index.md` are up to date.
