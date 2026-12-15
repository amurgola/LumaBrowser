# resonant.js (vendor)

`core/llm-server/ui/resonant.js`

ResonantJs, the owner's reactive templating framework, vendored byte for byte
from `amurgola/ResonantJs` `main` at commit `fbd1495` (1.3.1 plus three
unreleased commits, copied 2026-11-20), plus changes made in the ResonantJs checkout and not yet committed there:
debounced callbacks and `res-on*` handlers on an array item's root element (2026-12-09), and the redraw rework of
2026-12-12 (rows that follow their items, redraws scoped to what changed, one flush per change, `settled()` and
`flush()`), and the typed templates of 2026-12-13 (`res-use-by`, `res-attr`, `res-options`, selects bound in list
rows), and, the same day, expressions read without eval, nested lists drawn as rows, and the pointer, drag and
context menu events. Later that day: a scoped instance's own variables in
expressions, `res-include` inside registered templates, bound template roots, bound inputs beside handlers,
`addAll` in one step, and `style` through the style object. It is an allowed exception to the house
rules: not one class per file, not a module, and it keeps its em-dashes because
the owner's rule is "copy it unchanged". Nothing here differs from upstream. A
framework change is made in ResonantJs first, with its tests there, and arrives
here by copying the file again.

## What the app relies on

- **An edited array row is updated in place.** Setting a property on an array
  item keeps the item's row element and rewrites only the bound values that
  changed; sibling rows are neither re-rendered nor moved. A row is re-created
  only when its item is replaced by a different object.
  [ModelListController](js/models/ModelListController.md)`.patchRow` feeds
  download progress through this several times a second. Before the 2026-11-20
  copy the framework re-created the patched row and detached and re-appended
  every sibling on each change, so the row under the pointer lost its hover
  highlight on every tick (the model list pulsed) and focus inside the row was
  dropped.
- **A row follows its item.** An item is known by identity, not by the index
  it was created at, so its row is redrawn for it after a `sort`, an
  `unshift`, a splice, a filter (in place or by assigning the filtered array)
  or a drag to another position, in every list that shows it, and in a list
  bound through a path (`res="state.todos"`). Before the 2026-12-12 copy an
  edit after any of those, or in the same tick as one, was attributed to
  another row and the changed row kept its old content.
- **A redraw touches what changed.** One property of an object leaves the
  elements bound to its other properties alone (a `res-html` block keeps its
  nodes), an item's nested list is visited only when that list or something in
  it changed (and then only the rows of the changed entries are filled), and no write puts back the text, HTML, `display` or classes an
  element already has. An element emptied from outside is still filled again.
  `forceUpdate()` on an array fills every row again.
- **One flush draws everything a change set off**, on one timer: every
  variable changed in the same tick, the computed values that follow, and what
  callbacks write in turn. `await resonant.settled()` resolves when nothing is
  waiting to be drawn and `resonant.flush()` draws at once; use them instead of
  sleeping. A computed value also follows a variable that is given a new array
  or object. Not changed: assigning a new array or object to a variable still
  fires no `addCallback` listener and does not rewrite a persisted copy.
- `stream(name, { patch })`, where `patch(el, html)` writes a flush instead of
  `el.innerHTML = html` (the chat's live answer passes
  [HtmlPatcher](js/dom/HtmlPatcher.md)`.apply`).
- Scalar writes render in the batched flush: read the DOM after
  `settled()`, not synchronously after a write.
- An array's per-item template is cached on the template element, not on
  `window` as `<variable>_template`.
- `addCallback(name, fn, { debounce: ms })` fires once after the variable has
  been quiet for `ms`, and `addCallback` returns a remover that also cancels a
  waiting call. The [text editor](js/editor/TextEditor.md)
  uses it as its 500 ms "stopped typing" signal.
- A `res-on*` handler on the array item's root element itself binds, so a
  list of buttons can be `<button res="actions" res-onclick="res.run">`.
  Before, only descendants of the item were bound and such a button was dead
  ([SelectionActions](js/editor/selection/SelectionActions.md)
  found it).

- **A list row takes the template its item names.** On a mount with
  `res-use="field" res-use-by="type"` an item whose `type` is `select` is
  drawn from the template registered as `field:select`; an item whose value
  has no template takes the usual one (`field`). An item that names another
  template later gets a new row and every other row keeps its element.
  `res-attr="{ placeholder: hint, min: item.min }"` sets attributes from an
  expression (null, undefined and false take one off, true leaves it bare,
  `on*` names are refused), `res-options="options"` fills a `<select>` from
  `{ value, label }` entries before its value is shown, and a select in a row
  writes the chosen value back to its item.
  [FieldForm](js/forms/FieldForm.md) and
  [FieldTemplates](js/forms/FieldTemplates.md) are built on these.
- **It runs on a page that refuses eval.** `res-display`, `res-style` and
  `res-attr` expressions are compiled with `new Function` where the page allows
  it. On a page whose Content Security Policy has no `'unsafe-eval'` (the
  `luma:` pages, the palette, the On Demand panel, the IDE webview) the
  framework reads the expression itself and gives the same value. A policy in a
  `<meta>` tag is read first, so nothing is reported as a violation; a policy
  sent as a header is found by one attempt. What it reads: names, member and
  index access (`?.` too), calls, numbers, strings, template literals, array
  and object literals, arrow functions with an expression body, `!`, unary `-`
  and `+`, `typeof`, arithmetic, comparisons, `in`, `instanceof`, `&&`, `||`,
  `??` and `?:`. An assignment, `new`, a regular expression literal or spread
  is reported as an error on such a page, so shared templates keep to that
  list. A name is a property of the item, `item`, `state`, or of `window`.
- **A list inside an item is drawn as rows of its own.** A `res-prop` that
  names an array draws one row per entry inside that element, cloned from the
  element's own markup or, with `res-use` and `res-use-by`, from registered
  templates. A nested row is filled from its own entry exactly as a top-level
  row is: its conditions, classes, attributes and select options follow the
  entry, its handlers are called with the entry, its inputs write to the
  entry, and it keeps its element (and the focus in it) across an edit, a push
  or a reorder. A registered template can hold a list drawn from the same
  templates, so a group of fields can hold fields. Before this copy a nested
  list was rebuilt whole on every change, a handler in it was called with the
  outer item, and what was typed into it was written to the wrong object. An
  input bound to a property of an object inside an object, or inside a list
  item, now writes to that object too.
- **More events bind.** `res-on<event>` covers `contextmenu`, `auxclick`,
  `paste`, the `pointer*` events, `dragstart`, `dragend`, `dragenter`,
  `dragover`, `dragleave`, `drop`, `wheel` and `scroll` beside the click, key,
  input and focus events it had. `bindEvents(root)` on static markup leaves the
  handlers of list rows under it with their items.

- **A view of its own finds its variables.** An instance made for one element
  (`bindToWindow: false`, what [ResonantView](js/resonant/ResonantView.md)
  uses) keeps its variables off `window`, and expressions inside it still find
  them by name: outside a list (`res-display="busy"`) and in a row beside the
  item's properties (`res-style="selected === id ? 'is-on' : ''"`), where an
  item property wins over a variable of the same name. A row condition that
  names another variable is judged again when that variable changes. `addAll`
  puts every variable in place before anything is drawn.
- **Templates are built from templates.** A `res-include` inside a registered
  template becomes part of every row drawn from it and is filled from the
  row's item. The root element of a registered row template can carry
  `res-prop` itself (`<button res-prop="label">`).
- **A bound control keeps writing beside a handler.** An input, select or
  checkbox bound with `res-prop` that also has `res-onchange` or `res-oninput`
  writes its value to the item first, then the handler is called.
- **A shown element has no inline display.** `res-display` hides with
  `display: none` and shows by taking the inline display off, so a flex or
  inline element keeps its own layout (it used to be given `display: inherit`).
  `res-options` draws an entry `{ label, options }` as an `<optgroup>`.
- **A `style` set by `res-attr` goes through the element's style object**, so
  it works on a page whose policy refuses inline style attributes.
- **A list can be its own box.** `res-container` on a list element with
  `res-use` draws the rows and the `res-empty` state inside the element, which
  stays visible. Without it the element is the hidden template and the rows
  are appended to its parent, as before. `res-empty` works on a nested list
  too, and a registered row template whose root element is itself a nested
  list (`<nav res-prop="buttons" res-use="tool">`) is drawn.
- **Views do not reach into each other.** An instance made for an element
  marks it with `res-scope`; an instance around it leaves everything inside
  that element to the inner one, so two views can use the same variable names.
  The inner root element itself is shared: the outer markup can show, hide or
  style the slot it hands to an inner view. Bindings on an instance's own root
  element (`res`, `res-display`, `res-style`, `res-attr`) are applied.
- **Conditions read names, not rewritten text.** `res-display` takes the
  item's properties by name as `res-style` and `res-attr` do, so `item.done`
  works in a row whose item has `done`, and a property name inside a string
  is left alone. In markup bound to one value of an object
  (`res="lock.idle"`) expressions read the holding object: `lock.set` and
  `set` both work.
- **Properties a control only shows through its property are written there.**
  `res-attr` sets `indeterminate`, `checked`, `selected` and `value` on the
  element as well. A `res-options` entry with `disabled: true` is drawn
  disabled. `res-on<event>` also covers `load`, `error`, `toggle`,
  `mouseenter`, `mouseleave`, `mouseover`, `mouseout`, `mousemove`,
  `animationend` and `transitionend`.
- **An emptied text element holds no node** (`:empty` matches it), and a
  variable that was not added with `persist` never touches `localStorage`.
- **A view's bindings are read once.** Which elements each variable is bound
  to and which `res-display`, `res-style` and `res-attr` expressions use it is
  read in one pass over the view's root and kept until an element is added or
  removed or a binding attribute changes (a `MutationObserver` on the root
  tells the framework; a written text does not count). The first draw of a
  view with many variables uses that one reading instead of six searches for
  each variable: 40 chat turns of up to 58 variables each drew in 15 ms in
  headless Chromium, 33 ms before. One change to a row of the 30-tab strip
  costs about 19 microseconds. While the markup keeps changing (a list that
  gains a row on every flush) each lookup is one search, so a 2,000-row list
  pays nothing extra. Markup a view's owner adds to the host later is still
  found.
- **A template string is parsed once for the page.** Every view registers the
  shared templates; the HTML is parsed the first time, and a view clones a
  template when it first draws with it.
- **A variable named `state` is read by that name.** In an expression `state`
  is the view's data unless the row's item or the view has a `state` of its
  own.
  The instances made for one root element share one observer, so a view mounted
  again on its host leaves nothing behind.
- **An object's markup reads its properties by name.** `res-attr` and
  `res-style` inside `res="panel"` (or `res="panel.part"`) take `busy` as
  `panel.busy`, as a list row takes its item's properties.
- **The element bound to an object reads it too.** `<div res="approval"
  res-attr="{ hidden: !open }">` follows `approval.open`, not only its
  descendants do.
- **A style and a condition share an element.** A `style` written or taken off
  by `res-attr` leaves the display that `res-display` decided on the same
  element. Before, each wiped the other.
- **A row can be a slot.** A list row that is the host of another view is
  filled as an element by its list and left alone inside. The row's own
  bindings stay the list's: the view mounted on the row does not evaluate them
  among its own variables (it used to, and logged an error when one of its
  variables had the name of a word in the row's expression). What the inner
  view puts inside the row is judged from the inner view's variables: the row's
  `res` is the outer list's binding and is not the context of anything in it
  (before this, `res-style`, `res-display` and `res-attr` inside such a view
  were never applied).
- **A view in a slot of a row is its own.** An instance mounted inside a row of
  another instance's list judges its conditions, classes and attributes from
  its own variables; the walk for a binding's context ends at the instance's
  root.
  Its lists keep their rows too when one has the name of the outer list (the
  model picker's `rows` inside a row of the gear panel's `rows`): a list counts
  as its own only the rows that no instance mounted inside it drew.
- **A registered row template keeps its inline display**, and a file box is
  never given a value.
- **A typed box writes on change as well as on input.** A text or number box
  whose value arrives without typing (autofill, automation that sets the value
  and reports a change) used to leave its variable stale, so a `res-onchange`
  handler that read the view's state saw the old value (the text editor's
  document title did).
- **Table rows are templates like any other.** A template string that starts
  with a table part (`<tr>`, `<td>`, `<th>`, `<tbody>`, ...) is parsed through
  a `<template>` element, which keeps it. A `res-options` entry's `title` is
  drawn as the option's tooltip.
- **Zero is a key.** A row whose `key` is `0` follows its item (the first tab
  has id 0). Only `undefined`, `null` and `''` mean "no key".
- **A transform may filter.** `filter()` on view data inside a `res-format`
  transform or an expression does not queue another draw. Before, a transform
  that filtered and sorted its list drew for ever and `settled()` never
  resolved.
- **`flush()` cancels the waiting timer**, so a test under fake timers that
  calls `flush()` leaves nothing pending.

## How modules use it

Pages load it as a classic script before their module entry:
`<script src="/llm-ui/resonant.js"></script>` (the PWA and Dashboard use the
same URL; the pop-out live page, written by LiveModuleDocument, loads it the same
way; the shell window's `index.html` loads the file by its path,
`core/llm-server/ui/resonant.js`; a `luma:` page loads `llm-ui/resonant.js`
from its own host, see [SharedUiRoute](../../browser/SharedUiRoute.md); a page
opened from a file, such as the palette, loads it by relative path). It defines `window.Resonant` and `window.ObservableArray`. Module code
never touches those globals directly; it goes through
[ResonantRuntime](js/resonant/ResonantRuntime.md). Importing the file as a
module was rejected: module code runs in strict mode, which would change the
framework's semantics, and loading it both ways on one page would evaluate it
twice.

## Globals

Writes `window.Resonant`, `window.ObservableArray`. With `bindToWindow` (the
default) an instance also mirrors each added variable onto `window`.
