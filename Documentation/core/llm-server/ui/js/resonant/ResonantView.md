# ResonantView

`core/llm-server/ui/js/resonant/ResonantView.js`

One piece of UI drawn through ResonantJs, and the base every view in the app is built on: its markup, its
templates, its variables and its handlers, on a Resonant instance of its own. Two views on one page can each
have a `rows` list, because a view's variables live on its instance and not on `window`. The rules for
writing a view are in [Building UI](../../../../../ui/BuildingUi.md).

## API

- `new ResonantView({ markup, templates, state, handlers, transforms })`
  - `markup`: the view's static markup with `res-*` bindings. Left out, the view binds the markup its host
    already holds (a pane written in the page's HTML) and `unmount` leaves it there.
  - `templates`: `{ name: html }`, registered beside the shared [UiTemplates](../templates/UiTemplates.md).
  - `state`: `{ name: value }`, the view's variables. All are in place before anything is drawn.
  - `handlers`: `{ name: (item, event) => ... }`, reached from the markup as `res-onclick="res.name"`. In a
    row the item is the row's item; outside a list it is `null`.
  - `transforms`: `{ name: (value, item) => html }` for `res-format="name"`.
- `mount(host)`: draws the view into `host`, replacing what it holds, and binds the handlers of the static
  markup. Returns the view.
- `state`: the variables, read and written by name (`view.state.rows.push(row)`, `view.state.busy = true`).
- `set(values)`: writes several variables; one the view does not have yet is added. A list given fresh
  objects that carry the same `key` values keeps its row elements.
- `onChange(name, listener, options)`: `listener(value, changedItem, action)` on every change of a variable;
  returns the function that stops it. `options.debounce` waits for the variable to go quiet.
- `settled()`: a promise for the moment the page shows every write made so far. `flush()` draws now.
- `isMounted`, `unmount()`.
- `ResonantView.plain(value)` (static): a plain copy of a value read from a view, lists and `{ }` objects all
  the way down; anything else (a string, a number, a Date, an instance of a class) is returned as it is. What
  a view hands out is live: the row a handler is given, and every list or object read from it or from `state`.
  A record given to the view is changed in place too: a list or object nested in it becomes live once read.
  The main process refuses a live value with "An object could not be cloned.", so a list or an object goes
  through `plain` before it is sent there. See [UiTraps](../../../../../ui/UiTraps.md) "Values that leave the
  page".
