# ViewerTabs

`extensions/models-3d/web/ViewerTabs.js`

Opens the 3D viewer in a browser tab.

## Methods

- `new ViewerTabs({ browser, gatewayInfo })`: core's browser service, and `{ baseUrl }`, filled in when the
  [routes](ViewerRoutes.md) are mounted.
- `urlOf(modelId)`: `<gateway>/api/ext/models-3d/viewer/`, with `?model=<id>` when there is one. Throws `API_OFF` while
  the local API is switched off.
- `open(modelId, title)` -> `{ tabId, url }`: brings the tab that already shows this address to the front, or creates
  an active one.

`localhost` in the gateway's address becomes `127.0.0.1`: that is the address core signs an app tab's own requests
for, so the page's calls to the add-on pass the gateway's checks.
