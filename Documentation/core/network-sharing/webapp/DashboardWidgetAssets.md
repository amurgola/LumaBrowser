# DashboardWidgetAssets

`core/network-sharing/webapp/DashboardWidgetAssets.js`

Which extension files the mirrored Dashboard may load at `/llm-ui/ext/<extensionId>/<path>`: only an active
extension's declared Dashboard widget modules and `dashboard.assets`
([DashboardContribution](../../shell/extensions/DashboardContribution.md)`.publishedFiles`). Unlike the desktop
gateway's ExtensionAssetGate it never serves chat bundles or setup tabs.

## Methods

- `new DashboardWidgetAssets(getExtensionManager)`.
- `resolve('<extensionId>/<file path>')`: `{ dir, file }` (file relative to dir, for `sendFile` with a root), or
  `{ status: 404 }` for an unknown or inactive extension and `{ status: 403 }` for an undeclared file.
