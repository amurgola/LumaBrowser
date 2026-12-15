const ScriptedFake = require('./ScriptedFake');
const DeviceRegistration = require('../models/DeviceRegistration');
const DeviceDeliveryMode = require('../models/DeviceDeliveryMode');
const PushMessage = require('../models/PushMessage');
const PushKind = require('../models/PushKind');

class FakeDevicePush extends ScriptedFake {
  constructor({ devices = [], deliveryMode = DeviceDeliveryMode.DELIVER_ALL, ...options } = {}) {
    super(options);
    this.devices = DeviceRegistration.fromList(devices);
    this.deliveryMode = DeviceDeliveryMode.require(deliveryMode);
    this.pushed = [];
  }

  async push(message) {
    return this._call('push', [message], () => {
      const model = PushMessage.from(message);
      const targets = model.deviceIds.length ? model.deviceIds : this.devicesFor(model.kind).map((device) => device.deviceId);
      this.pushed.push(model.with({ deviceIds: targets }));
      return { delivered: targets, failed: [] };
    });
  }

  devicesFor(kind) {
    return this._call('devicesFor', [kind], () => this.devices.filter((device) => (
      PushKind.require(kind) === PushKind.DIGEST ? device.receivesDigests : device.receivesInterrupts
    )));
  }

  mayRelayRaw(notification) {
    return this._call('mayRelayRaw', [notification], () => this.deliveryMode !== DeviceDeliveryMode.HUB_DECIDES);
  }
}

module.exports = FakeDevicePush;
