# DashboardRoutes

`core/network-sharing/host/routes/DashboardRoutes.js`

`/sharing/dashboard` routes for the mirrored Dashboard page. Routing only.

## Methods

- `new DashboardRoutes(service, auth)`; `mount(router)` adds, each behind `requireShareFlag('shareDashboard')`
  (403) and a backend check (503 when the host has no [RemoteDashboard](../dashboard/RemoteDashboard.md)):
  - `POST /dashboard/invoke` `{ channel, args }` (`requireToken`: the Authorization bearer only):
    `RemoteDashboard.invoke`, answered as JSON.
  - `GET /dashboard/events` (`requireBrowserCredential`): a new
    [DashboardEventStream](../dashboard/DashboardEventStream.md).

## Why

invoke is the write path to the host. A header-only credential cannot ride a cross-site form or image request and
never lands in a logged URL, and the page's shim already sends the bearer. The event stream keeps the cookie and
`?token=` because an EventSource cannot set a header.
