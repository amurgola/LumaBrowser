# DashboardPageRouter

`core/network-sharing/webapp/DashboardPageRouter.js`

The web backend's Dashboard mirror, mounted by [WebAppServer](WebAppServer.md) ahead of `/llm-ui`.

## Routes

Every request needs the browser credential (the web client's `luma_share_token` cookie, a bearer or `?token=`),
`shareDashboard` (403 text otherwise) and a Dashboard backend (503).

- `/dashboard-ui/` and `/dashboard-ui/dashboard.html`: the desktop page from
  [DashboardPageHtml](DashboardPageHtml.md). The bare `/dashboard-ui` redirects to the slash form, which the page's
  relative `css/` and `js/` links need.
- `/dashboard-ui/lib/gridstack/*`: `node_modules/gridstack/dist`.
- `/dashboard-ui/*`: the page's stylesheets and modules from `core/dashboard/ui`.
- `/llm-ui/ext/<extensionId>/<path>`: an extension's Dashboard widget module or declared asset, through
  `RemoteDashboard.resolveWidgetAsset` ([DashboardWidgetAssets](DashboardWidgetAssets.md)).

Everything is served `Cache-Control: no-store`. The page loads the chat's shared modules from `/llm-ui/`, which the
web backend already serves.
