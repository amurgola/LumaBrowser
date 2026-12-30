# FieldForm

`core/llm-server/ui/js/forms/FieldForm.js`

A form drawn from a list of typed fields through ResonantJs. Each field takes
the [FieldTemplates](FieldTemplates.md) template of its type; the values live
in the field rows themselves (nested fields in nested lists), so nothing reads
them back out of the DOM.

## Methods

- `new FieldForm({ fields, idPrefix, onCommit, handlers, family })`.
  - `fields` is `[{ key, type, label, hint, help, placeholder, value, options,
    min, max, step, ref, classes, hidden, fields, items }]` plus the
    properties `FieldTemplates.ROW_PROPS` lists for the type; only `key` is
    required. `type` names a template (`text` is the default; `boolean` and
    `string` are read as `bool` and `text`); a type without a template is
    drawn as a text line. `options` is `[{ value, label, disabled?, title? }]`,
    where an entry `{ label, options: [...] }` becomes an `<optgroup>`;
    `disabled` greys an option out and `title` is the note the opened list
    shows for it. `fields` holds the
    nested fields of a group or section; `items` the `{ key, title, ref,
    fields }` of a repeater. `ref` is a caller's handle for `rowByRef`;
    `classes` are added to the field's root; `hidden` hides it.
  - `idPrefix` makes the controls' ids unique on the page (nested ids extend
    their parent's).
  - `onCommit(key, value, row)` is called once for each edit the user commits
    (the control's `change` event: on blur for typed text, at once for a
    checkbox or a select), nested fields included, not on every keystroke.
    `value` is what `values()` gives for the field.
  - `handlers` are `{ name: (row, event) => ... }` for the actions the
    templates name (`fieldRun`, `fieldUpload`, `fieldAddItem`, ...). The form
    handles `fieldCommit`, `fieldFold` (a section's title), `fieldEdited`
    (clears a tune row's outline) and `fieldPickFile` (an Upload button opens
    the hidden file box beside it) itself.
  - `family` is `field` (the usual look, the default) or `tune` (the
    [TuneDialog](../chat/composer/TuneDialog.md) rows).
- `mount(host)` replaces the host's content with the form (a `.luma-fields`
  list with `res-container`) and returns the form. The form is a
  [ResonantView](../resonant/ResonantView.md), so two forms on one page do not
  share variables. Throws when the page did not load `resonant.js`.
- `values()` returns every field's value by key, the fields nested in a group
  or section read into the same object: a number field gives a number (null
  when emptied), a bool a boolean, an `interval` its milliseconds (a preset's
  value, or Custom's minutes times 60000), the rest strings.
- `setValues(values)` writes the given values into the top-level fields they
  name; the controls show them when it returns. An `interval` takes
  milliseconds as its `value` (here and in `fields`): one that matches a preset
  option selects it, any other selects Custom with the whole minutes in its box.
- `rowOf(key)` is the live row of a top-level field and `rowByRef(ref)` the
  row with that `ref`, nested fields and repeater items searched. Writing a
  row's properties (`hidden`, `busy`, `status`, `items`, ...) redraws that
  field on the next flush.
- `itemRow(item, list)` builds the row of one more repeater item for the live
  repeater row `list` (push it onto `list.items`).
- `settled()` resolves once the page shows every write made so far.

The caller's field objects and option lists are copied, never changed.

## Used by

[DesktopSettingsTab](../../../../../extensions/desktop-integration/ui/DesktopSettingsTab.md)
(a feature's `settingsSchema`),
[RunForm](../../../../../extensions/site-apis/ui/RunForm.md) (an endpoint's
params), [SchemaCard](../chat-ext/SchemaCard.md) (chat-mode setup forms) and
[TuneDialog](../chat/composer/TuneDialog.md) (family `tune`).

## Globals

Reads `window.Resonant` through ResonantRuntime.
