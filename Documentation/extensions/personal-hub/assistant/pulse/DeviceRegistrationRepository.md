# DeviceRegistrationRepository

`extensions/personal-hub/assistant/pulse/DeviceRegistrationRepository.js`

Plain queries over hub_assistant_devices: the user's registered devices (by sharing credential id) and which of them receive digests or interrupts.

Table: `hub_assistant_devices`, rows as `DeviceRegistration`.

## Methods

- `listAll()`
- `listForDigests()`
- `listForInterrupts()`
