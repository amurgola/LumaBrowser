# AutomationServerSettings

`core/shell/automation/AutomationServerSettings.js`

The settings of an automation server extension, in the extension's key-value store. A subclass sets `NAMESPACE` (the
start of every key, so it can never change) and `DEFAULT_PORT`.

## Methods

- `read()` -> `{ enabled, port, host, fallback: { defaultEnabled, onFindFail, onClickIntercepted, slot } }`.
- `write(patch)` writes only the fields present: booleans are coerced, a non-numeric port becomes the default, host is
  stringified, an empty slot becomes null.
- `_get(name, default)`, `_set(name, value)` for a subclass's own fields.

| Key after the namespace | Default |
|---|---|
| `.enabled` (autostart gate) | false |
| `.port` | `DEFAULT_PORT` |
| `.host` | `127.0.0.1` |
| `.fallback.enabled` | false |
| `.fallback.onFindFail`, `.fallback.onClickIntercepted` | true |
| `.fallback.slot` | null |
