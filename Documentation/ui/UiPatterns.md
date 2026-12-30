# UI patterns

The shapes that come up again and again, each with the one way it is built here and a file to copy from. The
rule and the bindings are in [Building UI](BuildingUi.md); the shared pieces by name are in the
[template catalogue](TemplateCatalogue.md).

## A list that refreshes

The most common view: records come from an API, the list shows a row for each, a refresh keeps the rows.

```js
async refresh() {
  const records = await this._api.list();
  this._view.set({ rows: records.map((record) => Thing._row(record)) });
}
```

- The list element carries `res="rows" res-use="thingRow" res-empty="noThings" res-container`.
- `_row(record)` returns a fresh object with a `key` and every property the template reads. Fresh objects with
  the same keys keep their row elements; only what differs is rewritten.
- One row changing between refreshes (progress, a toggle) is written on the live row:
  `this._view.state.rows.find((row) => row.key === id).percent = 40`. Do not rebuild the list for it.
- Copy from: `ui/shell/settings/sharing/SharingTokensList.js`.

## A pane whose markup is in an HTML file

The Settings panes and the LLM tab's frame are written in `index.html` / `llm-tab.html`.

- Put the `res-*` attributes in the HTML file, keep the existing ids and classes, and make the view without
  `markup`: `new ResonantView({ templates, state, handlers }).mount(document.getElementById('gsShareClients'))`.
- `unmount()` leaves such markup in place.
- When a larger view over static markup contains the host of a smaller one, the outer view must not bind the
  inner host's inside. A mounted view marks its host with `res-scope` itself; when the outer view can mount
  first, write a bare `res-scope` attribute on the inner host in the HTML.

## A view inside a view

A card that hosts a list owned by another class, a board that hosts widgets, a pane with a form in it.

- The outer markup has an empty slot element. The outer class finds it once after mounting
  (`host.querySelector('.thing-slot')`) and mounts the inner view there. Finding a slot is the only DOM query a
  view class makes.
- The outer view can show, hide or style the slot (`res-display`, `res-style` on the slot element); it never
  reaches inside it. Both views may use the same variable names.
- A slot that must not add a box to a flex or grid parent gets a `display: contents` class in the area's own
  stylesheet (`.gs-view-host` in `ui/shell/css/settings-content.css`).
- An editor, a terminal, a canvas or a third-party widget is mounted in a slot the same way.

## Rows of several kinds

A menu with separators, a feed of mixed entries, a form of typed fields.

- One list, `res-use="entry" res-use-by="kind"`, one template per kind registered as `entry:<kind>`, and the
  plain `entry` template for the rest. No `if` in a template and no second list.
- A row that changes kind later (a pending item that becomes a result) is drawn again from the other template;
  every other row keeps its element.
- Copy from: `core/llm-server/ui/js/forms/FieldTemplates.js`, `UiTemplates` `menuItem` and `menuItem:sep`.

## Lists inside rows

Badges, actions, meta words, sub-rows.

- The row carries the list (`badges: [{ label, tone }]`, `actions: [{ id, label }]`), the row template draws
  it with `res-prop="badges" res-use="badge"`. A nested list always names a `res-use` template.
- A click on a nested entry calls the view's handler with the entry, not with the row, so an entry that acts on
  its record carries what the handler needs (`target: record.id`). See `SettingsListTemplates.action`.
- An empty nested list can show `res-empty="tpl"`.

## A form

- Plain label and control rows are a [FieldForm](../core/llm-server/ui/js/forms/FieldForm.md): a list of
  `{ key, type, label, hint, value, options }`, `onCommit(key, value)` when the user commits an edit, `values()`
  to read them all. A new kind of control is one more `field:<type>` template in
  [FieldTemplates](../core/llm-server/ui/js/forms/FieldTemplates.md).
- A control that belongs to a row of a list is bound in the row template (`res-prop="enabled"` on a
  `UiParts.switch`) with a handler on the same event to save it. The value is written to the row before the
  handler is called, so the handler reads `row.enabled`.
- A bound switch in Settings that saves one setting uses the Settings helper for it rather than a handler of
  its own (see the Settings entries in the [template catalogue](TemplateCatalogue.md)).
- Select options come from data: `res-options="models"` over `[{ value, label }]`, groups as
  `{ label, options: [...] }`, an unavailable choice as `disabled: true`, a note as `title`.
- A dropdown is always a native `<select>`. Its opened list is drawn by
  [SelectMenu](../core/llm-server/ui/js/select/SelectMenu.md), installed once per document, so a view writes the
  select and nothing else: no popup, no filter box, no key handling. Do not hide or wrap the select, and do not
  open it from code; listen for `change` as before.

## Busy, error and empty states

- `busy`, `error`, `note` are variables of the view. Buttons take `attrs: 'disabled: busy'`; an error line is
  `<div class="..." res="error" res-display="error"></div>`; a spinner is `UiParts.spinner()` under
  `res-display="busy"`.
- An empty list is `res-empty` with `UiParts.empty(sentence)`, never an `if (!rows.length)` branch that writes
  other markup.
- A notice (callout with a title, lines and a close button) is an entry drawn with `UiTemplates.notice()`.

## Progress

- A percentage on the row, drawn with `UiParts.progress('percent')`; an unknown length with
  `{ indeterminateExpr: 'percent === null' }`.
- Progress events several times a second write one property of the live row. The row keeps its element, hover
  and focus.

## Menus and popups

- Entries are data: `[{ id, label, danger, disabled } | { kind: 'sep' }]`, drawn with
  `res-use="menuItem" res-use-by="kind"`; the view's `menu` handler gets the entry.
- A popup that lives in another document (the shell's overlay) is sent its entries as data and draws them with
  its own view. Markup is never sent between documents.
- No native context menu and no OS tooltip in the app's chrome: a right-click opens a themed popup, a hover
  label comes from the shell's tooltip layer.

## Drag and drop, pointer work

- Bind `res-ondragstart`, `res-ondragover`, `res-ondrop`, `res-onpointerdown` in the row template; the handler
  gets the row's item.
- Move the row in the view's data, during the drag as well, so a refresh that arrives mid-drag does not put
  the row back. Copy from: `ui/shell/tabs/TabStripView.js` (`moveNextTo`) and `TabStripDrag.js`.
- Classes that only follow the pointer (`is-dragging`, a drop marker) are row properties too.

## Content that is not data UI

A rendered markdown body, a streamed answer, an image, an icon.

- Trusted, sanitised HTML is written with `res-html` (settled markdown) or through a transform of the view
  (`res-format="name"`, which escapes what it puts into HTML).
- A live stream goes through `resonant.stream` with `HtmlPatcher`.
- An icon is trusted inline SVG in the template itself, or a row property written with `res-html` when it
  varies per row.
- The frame around such content (header, actions, status, folds) is ordinary templates and state.

## Showing a moment, not a state

Flashing "Copied", shaking a field, focusing a box.

- A flash is state with a timer: set `copied = true`, clear it later (`CopyButton.flash` does this for copy
  buttons).
- Focus and scroll are the two things written to the DOM directly, after `await view.settled()` so the element
  exists and is laid out.
- Measuring (a popup's anchor, a textarea's height) happens after `view.flush()`.

## A window for browsing models

A place to search for models and download one (Hugging Face, CivitAI, the next one) is a
[ModelBrowserWindow](../core/llm-server/ui/js/model-browser/ModelBrowserWindow.md): the shell, the rows, the pane,
the download bar, minimising and Escape are shared, and a download is always the downloads list's
([ModelBrowserDownload](../core/llm-server/ui/js/model-browser/ModelBrowserDownload.md)). Copy from
`core/llm-server/ui/js/image-setup/CivitaiModal.js`, the smaller of the two. Do not write a second shell.

## A table

- Rows of a `<tbody>` are a list like any other: `<tbody res="lines" res-use="line" res-container>` with a row
  template that starts at `<tr>`. The empty state is a `<tr>` template too.

## An overlay with a backdrop

A dialog or a picker that closes on a click outside it.

- The class that owns the host writes the bindings on the host before mounting:
  `host.setAttribute('res-onclick', 'res.backdrop')`, a `res-style` for its open class. The host element is
  part of the view, so no extra wrapper is needed.
- The handler closes only when the click landed on the backdrop itself (`event.target === event.currentTarget`).
- Focus goes to the first control after `view.flush()`.

## One element with a few states

A toolbar button that is active or not, a badge that shows a count.

- A small view mounted on that element with bindings on the host itself:
  `<button id="bookmarkStar" res-style="starred ? 'is-on' : ''" res-attr="{ title: label }">`. It is still a
  view; there is no "too small for Resonant".
