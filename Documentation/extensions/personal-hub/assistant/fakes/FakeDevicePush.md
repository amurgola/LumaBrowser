# FakeDevicePush

`extensions/personal-hub/assistant/fakes/FakeDevicePush.js`

Fake DevicePush: devices in memory (DeviceRegistration fields), every push delivered to the devices that receive its kind and recorded in pushed; mayRelayRaw answers from the delivery mode a test set (DeliverAll by default).

## Construction

`constructor({ devices = [], deliveryMode = DeviceDeliveryMode.DELIVER_ALL, ...options } = {})`

## Methods

- `push(message)`
- `devicesFor(kind)`
- `mayRelayRaw(notification)`

Stands in for [DevicePush](../pulse/DevicePush.md). It is for tests and for building against before the real class exists; nothing in the app uses it.
