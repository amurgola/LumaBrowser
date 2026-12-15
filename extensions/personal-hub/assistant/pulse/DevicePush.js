const DeviceDeliveryMode = require('../models/DeviceDeliveryMode');
const DeviceRegistration = require('../models/DeviceRegistration');
const PushKind = require('../models/PushKind');
const PushMessage = require('../models/PushMessage');
const PulseClock = require('./PulseClock');

class DevicePush {
  static WORKSTREAM = 'F';
  static CONTRACT = ['push', 'devicesFor', 'mayRelayRaw'];
  static EVENT_KINDS = { Digest: 'hub.item', Interrupt: 'hub.alert' };
  static DASHBOARD_PATH = '/dashboard-ui/';
  static NOT_SHARING = 'Network Sharing is off, so nothing can reach the devices.';
  static QUIET_NIGHT = 'It is the quiet night between the last digest and the morning one.';

  constructor({ devices, settings, publish = null, listPaired = null, now = () => new Date() }) {
    this._devices = devices;
    this._settings = settings;
    this._publish = publish;
    this._listPaired = listPaired;
    this._now = now;
  }

  async push(message) {
    const failures = [];
    let model;
    try {
      model = PushMessage.from(message);
    } catch (error) {
      return { delivered: [], failed: [{ deviceId: null, error: error.message }] };
    }
    const targets = model.deviceIds.length ? [...model.deviceIds] : this._safeTargets(model.kind, failures);
    const refusal = this._refusal(model);
    if (refusal) return { delivered: [], failed: [...failures, ...targets.map((deviceId) => ({ deviceId, error: refusal }))] };
    return this._publishTo(model, targets, failures);
  }

  devicesFor(kind) {
    return PushKind.require(kind) === PushKind.DIGEST ? this._devices.listForDigests() : this._devices.listForInterrupts();
  }

  mayRelayRaw(_notification) {
    try {
      return this._settings.load().deviceDelivery !== DeviceDeliveryMode.HUB_DECIDES;
    } catch (_) {
      return true;
    }
  }

  listDevices() {
    const registered = new Map(this._devices.listAll().map((device) => [device.deviceId, device]));
    const paired = this._paired();
    const rows = paired.map((device) => this._row(device.id, device.label, true, registered.get(device.id)));
    for (const device of registered.values()) {
      if (!paired.some((other) => other.id === device.deviceId)) rows.push(this._row(device.deviceId, device.label, false, device));
    }
    return rows;
  }

  setDevice(fields) {
    const current = this._devices.get(fields.deviceId);
    const saved = this._devices.save(DeviceRegistration.from({
      createdAt: this._now().toISOString(), ...(current ? current.toJSON() : {}), ...fields,
    }));
    return this._row(saved.deviceId, saved.label, this._paired().some((device) => device.id === saved.deviceId), saved);
  }

  _safeTargets(kind, failures) {
    try {
      return this.devicesFor(kind).map((device) => device.deviceId);
    } catch (error) {
      failures.push({ deviceId: null, error: error.message });
      return [];
    }
  }

  _refusal(model) {
    if (typeof this._publish !== 'function') return DevicePush.NOT_SHARING;
    if (model.kind === PushKind.INTERRUPT) return null;
    try {
      const settings = this._settings.load();
      return PulseClock.isQuietNight(this._now(), settings.digestTimes, settings.workHours.timeZone) ? DevicePush.QUIET_NIGHT : null;
    } catch (_) {
      return null;
    }
  }

  _publishTo(model, targets, failures) {
    const delivered = [];
    for (const deviceId of targets) {
      try {
        this._publish({ kind: DevicePush.EVENT_KINDS[model.kind], title: model.title, body: model.body, path: model.path || DevicePush.DASHBOARD_PATH, owner: deviceId });
        delivered.push(deviceId);
      } catch (error) {
        failures.push({ deviceId, error: (error && error.message) || String(error) });
      }
    }
    return { delivered, failed: failures };
  }

  _paired() {
    if (typeof this._listPaired !== 'function') return [];
    try {
      return (this._listPaired() || []).filter((device) => device && device.id);
    } catch (_) {
      return [];
    }
  }

  _row(deviceId, label, paired, registration) {
    return {
      deviceId,
      label: label || (registration && registration.label) || deviceId,
      paired,
      registered: !!registration,
      receivesDigests: !!registration && registration.receivesDigests,
      receivesInterrupts: !!registration && registration.receivesInterrupts,
    };
  }
}

module.exports = DevicePush;
