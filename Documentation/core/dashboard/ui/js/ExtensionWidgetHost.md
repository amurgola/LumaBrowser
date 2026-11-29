# ExtensionWidgetHost

`core/dashboard/ui/js/ExtensionWidgetHost.js`

Builds the `host` object an extension's Dashboard widget or page receives.

## Methods (static)

- `create(api, extensionId, nav = null)` -> a plain object of closures
  (module code may destructure it). `nav` is what
  [DashboardTabs](DashboardTabs.md)`.hostFor` gives, or `null`:
  - `extensionId`.
  - `call(method, ...args)`: `dashboardAPI.ext.call(extensionId, method, args)`
    unwrapped: resolves the result, throws the host error (or
    `extension call failed`). Only methods the extension's manifest lists under
    `dashboard.api` succeed ([ExtensionApiCall](../../../shell/extensions/ExtensionApiCall.md)).
  - `onEvent(cb)` -> detach: the extension's `{ type, payload }` events over
    `dashboardAPI.ext.onEvent` ([DashboardEventBroadcast](../../../shell/extensions/DashboardEventBroadcast.md));
    a no-op detach without a callback.
  - `openTab(url)`: a real browser tab through `dashboardAPI.liveApi.openTab`;
    throws the host error.
  - `openChat()`: focuses the LLM tab (`dashboardAPI.openChat(null)`); resolves
    whether it opened.
  - `showPage(pageId, params?)`: shows one of this extension's own Dashboard
    pages (its manifest id) and hands it `params`; resolves whether there is
    such a page (false without `nav`).
  - `onShown(cb)` -> detach, on a page's host only: `cb(params)` each time
    the page is shown.
