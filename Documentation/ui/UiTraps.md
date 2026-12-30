# UI traps

What has gone wrong while building views here, and what to do instead. Each of these cost someone an hour once.
Read it before a first view and again when a view misbehaves. The rule itself is in
[Building UI](BuildingUi.md).

## Drawing and timing

- **A write is drawn on the next tick.** `view.state.busy = true` followed by a DOM read sees the old page.
  In a test, `await view.settled()`. In app code that must measure, anchor or focus right away, `view.flush()`
  first.
- **`settled()` waits for a timer.** Under jest fake timers it never resolves. Use `view.flush()` there, or
  real timers.
- **Focus after the draw.** `await view.settled()` and then `focus()`. Focusing an element that the pending
  draw is about to show does nothing.
- **A redraw writes only what differs.** An element changed from outside the view (by another script, by a
  test) is not put back until its data changes. Do not mix hand patching with bindings on one element.

## Rows and keys

- **No `key`, no kept rows.** A list given fresh objects without keys rebuilds every row: focus, hover and
  scroll position inside the rows are lost and the list flickers.
- **Keys are unique in their list.** Two rows with one key show one row's content twice. Build keys from the
  record's id, not from a label. `0` is a valid key; `''`, `null` and `undefined` mean no key.
- **Every row has every property its template reads.** A bare name the item lacks (`res-display="error"` on a
  row without `error`) is an error in the console and the element is left as it was. Give it a value (`''`,
  `null`, `false`, `[]`) in `_row`, or read it as `item.error`.
- **A row property named `item` or `state` hides those names** in that row's expressions. Do not name row
  properties `item` or `state`.
- **`view.set({ form: draft })` adopts the object.** The view makes it reactive and writes user input into
  it. Pass a copy when the caller keeps the original.
- **Do not hold on to row objects across `set`.** After `view.set({ rows })` the live rows are
  `view.state.rows`, not the array you passed. Find the row again by key before writing to it.

## Templates and markup

- **One-line template strings lose spaces.** Two inline elements on separate lines of an HTML file have a
  space between them; `'<span>a</span>' + '<span>b</span>'` has none. Write the space where the old markup
  had one, and compare screenshots.
- **A nested list without `res-use` clones itself.** `res-prop="tags"` with inner markup but no `res-use`
  repeats the list element per entry. Always name a row template.
- **A top-level list without `res-container` is a hidden template.** Its rows are appended at the end of its
  parent, after any sibling. Use `res-container` so the list element holds its rows.
- **A list element must be inside the view's host**, not the host itself.
- **A select's list is not the system's.** [SelectMenu](../core/llm-server/ui/js/select/SelectMenu.md) draws it,
  in the top layer of the same document, and stops the list's keys and clicks at the window. A test that opens a
  select with a real press finds `.luma-select-menu`, not a system popup; setting the value from code or with
  Playwright's `selectOption` works as before. A select in the shell's chrome with a page view below it cannot
  show a list in the document: mark it `data-native-select` or use the overlay's menu.
- **A select shown only while the focus is inside its row** (`:focus-within`) hides when its list opens, because
  the focus moves into the list. Add `:has(select[data-select-open])` to that rule, as the Hub's quick add does.
- **A select's options are never a template.** Fill them with `res-options` (`{ value, label, title,
  disabled }`, groups as `{ label, options }`).
- **The shared template names are taken** on every view (`badge`, `chip`, `action`, `menuItem`, `keyValue`,
  `stat`, the notice parts). A feature's templates carry the feature's name (`settingsRecord`, `runtimeRow`).
- **Wrapper elements change layout.** A nested list needs an element to live in. In a flex or grid parent
  give that wrapper a `display: contents` class in the area's stylesheet rather than restyling the parent.
- **A row template has one root element.** A pair that has no parent of its own (`<dt>` and `<dd>`) is wrapped
  in a `display: contents` element.
- **`res-prop` takes one name, not a path.** `res-prop="input.value"` binds nothing. For a value inside an
  object of the row, wrap the control in an element bound to the object:
  `<span res-prop="input"><input res-prop="value"></span>`.
- **`res-prop` needs something around it.** Directly in a view's markup, outside a list row and outside an
  object binding, `res-prop="title"` draws nothing. Bind a variable with `res="title"`, or put it inside
  `res="panel"`.
- **A template built from another comes after it.** Static class fields are set in order, so
  `static ROW = '...' + Thing.BADGE` reads `undefined` when `BADGE` is declared below it.
- **A style from `res-attr` replaces the whole inline style** (the display that `res-display` decided is
  kept). Read it back in a test with `element.style.getPropertyValue(...)`; the attribute text is normalised
  by the browser.
- **`res-style` adds and removes only its own classes.** A class written in the markup stays whatever the
  expression gives. A class that must come and go (`active`) is not also written statically.
- **`res-display` shows by removing the inline display.** An element that is hidden by its CSS class stays
  hidden when the expression turns true. Hide with `res-display` or with a class, not both. For the same
  reason an inline `style="display: contents"` (or `flex`) on that element is lost the first time it is shown:
  give the display through a class.

- **A bound `open` on a `<details>` in a row needs `res-ontoggle`.** The browser opens the fold itself and the
  row never hears of it, so the next change anywhere in that row (a nested row's progress, a switch) reads
  `open: foldOpen` again and shuts the fold under the user. Write the row's property in a toggle handler
  (`buildsToggled` in RuntimesCard, `logToggled` in PlanExplainer). A fold bound to a variable of the view is
  only written when that variable is set.

## Expressions

- **Small language only.** Names, member access, calls, literals, `?:`, `&&`, `||`, `??`, comparisons,
  arithmetic, template literals. No assignment, `new`, regular expression literals or spread: the `luma:`
  pages, the palette, the overlay, the web app and the IDE webview refuse `eval`, and a shared template must
  work on all of them.
- **Decide in `_row`, not in the template.** A condition longer than a comparison or two becomes a boolean on
  the row. Never filter or sort view data in an expression.
- **A handler outside a list gets `null`** as its item; a handler on a nested entry gets the entry, not the
  outer row.
- **A bound control writes first.** With `res-prop` and `res-onchange` on one control the handler runs after
  the value is in the row; do not read `event.target.value`.

## Views among views

- **An outer view over static markup can bind an inner view's markup** when it mounts first. Put a bare
  `res-scope` attribute on the inner host in the HTML file.
- **Two views on one host fight.** One host, one view. Mount the second in a slot.
- **A host's own bindings belong to one view.** Bindings written on a host before `mount` are the mounted
  view's. When the host is a row another view's list drew, the row's bindings stay that list's (they read
  the row's item) and the inner view leaves them alone. A host that sits inside a row, but is not the row,
  is judged by both views: give it no bindings from the outer template, or wrap it.
- **Views inside views may reuse names.** A view mounted inside a row of another view's list can call its own
  list by the same name (`rows` in both): each list keeps and removes only its own rows.
- **A mount per paint is a smell.** A view is mounted once and then given data. If a class calls `mount`
  every time something changes, it is still repainting.
- **Unmount what you tear down.** A view whose host is removed is dropped with it, but a class that
  subscribed to a store, a timer or an IPC channel for the view must stop those when the surface closes.

## Values that leave the page

- **What a view hands out is live.** The row a handler is given, every list or object read from that row
  (`row.itemIds`, `row.thread`), and every list or object read from `view.state` are live objects the
  framework watches. `state.rows.filter(...)` is a plain array of live rows, and `{ ...row }` keeps the live
  values nested in it.
- **The main process refuses a live value.** Sent through a preload API, `ipcBridge.invoke`, a widget's
  `host.call` or `postMessage`, it fails with "An object could not be cloned." and the action does nothing.
  A string, a number or a boolean read from a row is fine. A flat list is sent as `[...row.ids]`; anything
  nested goes through `ResonantView.plain(value)` at the place that sends it. `fetch` with `JSON.stringify`
  is not affected.
- **jsdom does not show it.** A `jest.fn()` takes a live value without complaint, so the test passes and the
  app fails. A fake of a main-process call copies its arguments the way Electron does: see
  [UiTesting](UiTesting.md) "Fakes of the main process".
- **A record put in a view is changed in place.** The framework does not copy what it is given: the first
  time it reads a list or an object nested in a record, it writes the live version back into that record. So
  a record the class loaded and kept (`this._data`), and also put in a row (`row.thread = thread`) or gave to
  `set` as it was, can no longer be sent whole once the view has read it. Its strings and numbers can, and a
  record with nothing nested in it stays plain. Send the id and let the main process find the record, or send
  `ResonantView.plain(record)`.

## Hooks other code relies on

- **A hidden element still answers a selector.** A button hidden with `res-display` keeps its id and its
  `data-*` hook, so `querySelector('[data-recover-gpu]')` in a test, an e2e suite or a palette target can land
  on a hidden copy in another row. Where a hook must exist only when its control can be used, draw the
  variants as kinds of their own (`res-use-by`): the GPU health parts are `device` and `faulted`, and only
  the faulted one holds the Recover button. The same goes for text: a hidden part's words are still in
  `textContent`.
- **Distributable add-ons list their files.** A new module of an add-on goes into its manifest's asset list,
  or the packaged add-on loads without it. An add-on whose files changed needs its version raised before it is
  shipped, or an installed copy keeps the old files.
- **Pages get the framework by URL.** A new page or window loads `resonant.js` as a classic script before its
  module entry, and reaches the shared modules through the route its kind of page uses (see
  [resonant.js](../core/llm-server/ui/resonant.md) "How modules use it").
