# WatcherForm

`extensions/network-watcher/ui/WatcherForm.js`

The Network Watcher "Add a watcher" form. Its fields are variables of the
settings tab's view (`INITIAL_STATE`: `urlPattern`, `sendTo`, `note`,
`method`, `captureHeaders`, `captureBody`, `formError`, `testing`,
`testLabel`, `testResult`, `testStyle`).

## Methods

- `new WatcherForm(view)`: the settings tab's view.
- `read()`: `{ urlPattern, sendTo, note, method, captureHeaders, captureBody }`,
  text fields trimmed.
- `clear()`: empties the fields, method back to `*`, both captures off, error hidden.
- `setError(msg)`: shows the message, or hides the line when empty.
- `setTesting(busy)`: Send a test reads `Sending` and is disabled while busy.
- `setTestResult(msg, ok)`: colours it `var(--good)` / `var(--bad)` (default
  when `ok` is undefined) and clears the text after 6 s.
- `dispose()`: stops the pending clear.
