# DevicePush

`extensions/personal-hub/assistant/pulse/DevicePush.js`

Delivery to the user's registered devices (workstream F): digests and interrupts reach the phone through the Network Sharing event stream the Android app already follows (SharingHostService.publishEvent, one event per device credential as its owner). Also answers the one question any raw relay must ask under the user's device delivery mode: may this intercepted notification go to the devices as it is?

Filled in by workstream F. See [Contracts](../Contracts.md).

## Contract

```text
Contract (frozen; F fills in this class, integration wires the gate):
  push(message) -> Promise<{ delivered: [deviceId], failed: [{ deviceId, error }] }>: message is a PushMessage;
    deviceIds default to devicesFor(message.kind). Never rejects.
  devicesFor(kind) -> DeviceRegistration[]: the devices that receive that PushKind.
  mayRelayRaw(notification) -> boolean: synchronous and cheap, never throws. True under DeliverAll (devices keep
    getting every intercepted notification, as before the assistant); false under HubDecides (only the assistant's
    digests and interrupts reach devices). A broken or missing setting answers true, so an install behaves as
    before.
Never: decides what is worth pushing (the priority engine and the digest do), or pushes between the last evening
slot and the morning slot anything but an interrupt.
```

## Construction

`constructor({ devices, settings, publish = null, listPaired = null, now = () => new Date() })`: devices: DeviceRegistrationRepository; settings: AssistantSettingsRepository; publish(fields): SharingHostService.publishEvent or null when sharing is off; now().

Added by F (optional): listPaired(): the paired device credentials `[{ id, label }]` (SharingHostService.listTokens without the revoked ones), so the settings can list devices that are paired but not yet registered. See the Wiring section of [PulseService](PulseService.md).

## Methods

- `push(message)`
- `devicesFor(kind)`
- `mayRelayRaw(notification)`
- `listDevices()`: paired and registered devices merged, `[{ deviceId, label, paired, registered, receivesDigests, receivesInterrupts }]`, for the settings section.
- `setDevice({ deviceId, label?, receivesDigests?, receivesInterrupts? })`: saves one device's registration.

## Publishing

Each push publishes one sharing event per target device: `{ kind, title, body, path: '/dashboard-ui/', owner: deviceId }` with kind `hub.item` for a digest and `hub.alert` (high importance on Android) for an interrupt. With no publisher the push answers every device as failed with a plain reason. A digest during the quiet night (after the last digest slot of the day has passed, until the morning slot) is refused the same way; interrupts go at any hour. A paired device that was never ticked in the settings receives nothing.
