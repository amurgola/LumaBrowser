# DashboardApiShim

`core/network-sharing/webapp/public/js/dashboard/DashboardApiShim.js`

The web build of `window.dashboardAPI`: the same surface, channels and argument counts as the desktop preload ([DashboardPreloadApi](../../../../../dashboard/preload/DashboardPreloadApi.md)), built over [RemoteIpc](RemoteIpc.md).

## Methods

- `build(ipc)`: the `dashboardAPI` object. `onPinned` never fires remotely (the host sends it only to its own
  Dashboard tab).
