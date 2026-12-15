# MonitorForm

`extensions/page-change-detector/ui/MonitorForm.js`

The Page Monitors panel's create-and-edit form, as variables and handlers of
the panel's ResonantJs view (the fields are bound two-way in `panel.html`).

## Methods

- `new MonitorForm(invoke, onSaved)`; `STATE` holds the form's variables
  (`formOpen`, `newLabel`, `formTitle`, `formName`, `formUrl`, `formJitter`,
  `formWebhook`, `formNotifications`, `formNoRefresh`, `formError`,
  `submitLabel`, `submitBusy`) and `handlers()` its handlers (`toggleForm`
  for "+ New monitor", `closeForm`, `submitForm`).
- `attach(view, root)`: takes the panel view and mounts the shared
  IntervalPicker (`IntervalPicker.mount`, id `pcd-bar-interval`, 5 min) in
  `#pcd-bar-interval-mount`; the interval is a view of its own (ui-kit).
- `open(monitor)` / `close()`: show blank (`New monitor`, `Create`) or
  filled (`Edit monitor`, `Save`); the new button reads `Cancel` (and loses
  `primary`) while open; the name box takes focus. Both draw at once
  (the view is flushed), so the rows under the form are in place when they
  return.
- `closeIfEditing(id)`, `isOpen()`, `editingId`, `setError(msg)`, `read()`.
- `create()`: needs a name (`Give the monitor a name.`) and a URL
  (`Enter the page URL to watch.`); prefixes `https://` when the URL does not
  start with `http`; sends `create` with `enabled: true`.
- `save()`: needs a name; sends `update(id, values)` with an empty URL as
  undefined.

Both show `Creating...` / `Saving...` on a disabled button, close and call
`onSaved` on success, and otherwise show the handler error or
`Could not create the monitor.` / `Could not save the monitor.`

## Globals

None.
