# DashboardFailureFields

`core/dashboard/DashboardFailureFields.js`

The empty values a failed `core.dashboard.*` reply carries beside `{ success:
false, error }`, so the Dashboard page can render a failure without a check:

| Channel | Failure fields |
|---|---|
| `core.dashboard.widgets.listLive` | `widgets: [], extensionWidgets: [], extensionPages: [], hidden: []` |
| `core.dashboard.ext.call` | `result: null` |
| `core.dashboard.layout.get` | `layout: []` |
| `core.dashboard.tasks.list` | `tasks: []` |
| `core.dashboard.tasks.runs` | `runs: []` |

One table for every place that answers `dashboardAPI`: the desktop
[DashboardIpcHandlers](DashboardIpcHandlers.md) read it, and a mirror of them
(the Network Sharing host's `RemoteDashboard`) can import it instead of
keeping its own copy. It has no Electron dependency, so it loads anywhere.

## Methods (static)

- `for(channel)` -> a fresh copy of the channel's fields, `{}` for a channel
  with none.
- `BY_CHANNEL`: the table.

## Why

When `extensionPages` joined the `listLive` reply, the mirror's copy of the failure fields was not updated and no test noticed.
