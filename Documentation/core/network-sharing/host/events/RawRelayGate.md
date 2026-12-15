# RawRelayGate

`core/network-sharing/host/events/RawRelayGate.js`

The one seam through which an extension may hold back the raw relay of intercepted notifications (and pushed Hub
items) to paired devices. [HostAlertSources](HostAlertSources.md) asks it before each raw relay; alerts, approvals
and app notices are never gated. With no gate, or a gate that throws, the relay goes ahead.

The Hub's focus assistant registers `DevicePush.mayRelayRaw` while it runs (false under the HubDecides delivery mode)
and removes it when it is turned off or the Hub deactivates.

## Methods

- `static register(gate)`: `gate(fields) -> boolean`; returns `unregister()`. Throws for anything but a function.
- `static allows(fields)`: false only when some gate answers exactly `false`.
