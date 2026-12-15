# DeviceRows

`extensions/android/ui/settings/DeviceRows.js`

The Android settings tab's device list, drawn as the tab view's `devices` rows.

## Members

- `DEVICE` (`androidDevice`): a `.luma-card` with the device's name, its description and its buttons (a nested
  list of `ACTION`, `androidDeviceAction`, calling the view's `deviceAction`).
- `TEMPLATES`: the two by name.
- `DeviceRows.rows(devices, sdk)`: one row per device keyed by its name, with the buttons its state allows,
  disabled while the SDK has no emulator. Names are written as text (they come from files on disk).
- `DeviceRows.emptyText(sdk)`: what the empty list says (how to get a device, or that the SDK is missing).
- `DeviceRows.describe(device)`: "Android 36.1, Google Play. Running".
- `DeviceRows.actionsFor(state)`: Open always (opening starts the device), Start when stopped, Stop when running.

## Globals

None.
