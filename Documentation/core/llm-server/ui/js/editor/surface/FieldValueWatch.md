# FieldValueWatch

`core/llm-server/ui/js/editor/surface/FieldValueWatch.js`

Tells when a page sets a field's value from script (clearing a box after a send, filling it from a menu), which fires no input event. The field's own `value` property is wrapped while the watch runs. A field whose `value` something else already wraps is left alone. [FieldSurface](FieldSurface.md) uses it over a page's own field.

## Methods

- `constructor(field, onSet)`: `field` is a textarea or input; `onSet()` is called after a script changed the value (not when the value stayed the same).
- `start()`: wraps the field's `value`.
- `stop()`: the field gets its plain `value` property back.
- `quietly(change)`: runs `change()` without reporting the values it sets, so the editor's own writes are not taken for the page's.
