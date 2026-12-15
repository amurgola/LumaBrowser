# AndroidSettingsTab

`extensions/android/ui/settings/AndroidSettingsTab.js`

The Android settings tab: a ResonantView bound over `SETTINGS_HTML`, the markup the tab is registered with (the SDK
line `#ext-android-sdk`, the device list `#ext-android-devices`, New device `#ext-android-create`, the status line
`#ext-android-status`, the switches `#ext-android-fitToFrame`, `relayNotifications`, `agentAccess`, `stopOnQuit`,
`#ext-android-gpuMode` and `#ext-android-sdkPath`).

## Methods

- `activate(context)`: registers a settings tab of its own (`placement: 'tab'`, so Android has its entry in the
  Settings list: devices are opened from there, which is more than a setting), binds the view, reads the overview
  and shows it; it is read again whenever the tab is opened and every 2 s while a device is starting.
- `deactivate()`: stops the refresh timer.
- `AndroidSettingsTab.sdkLine(sdk)`: where the SDK is, or what is missing.

Every setting saves as it changes (`ext.android.saveSettings` with all of them, the changed field's own value
included). Device buttons (`deviceAction`) call `open`, `start`, `stop`; New device (`createDevice`) calls `create`
and is disabled without an SDK or a system image. The status line says what is running, or the error
(`luma-form-err`). The SDK folder keeps what the user is typing in it when the overview is read again.

## IPC

`ext.android.overview`, `saveSettings(patch)`, `create`, `open(name)`, `start(name)`, `stop(name)`.
