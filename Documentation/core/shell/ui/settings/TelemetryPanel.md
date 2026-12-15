# TelemetryPanel

`core/shell/ui/settings/TelemetryPanel.js` (ES module)

Settings > About > Privacy: the build status as a title line, then two settings rows: the anonymous lumabyte.com check-in state (with a link to General) and "Re-run setup".

## Methods

- `new TelemetryPanel(container, hooks)`: mounts a ResonantView on
  `container` (`#aboutPrivacyBody`, inside `#aboutSubpaneLicense`).
- `load()`: `core.telemetry.getStatus` (`{ allowed, optOut, developerMode }`)
  written to the view.
- `TelemetryPanel.checkInText(status)`: On, "Off (development build)", "Off
  (your choice)" or Off.
- Re-run hides Settings, then `hooks.rerunSetupWizard()`.

## Globals

Reads `window.ipcBridge.invoke`.
