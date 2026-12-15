const AssistantTable = require('../AssistantTable');
const DeviceRegistration = require('../models/DeviceRegistration');

class DeviceRegistrationRepository extends AssistantTable {
  static TABLE = 'hub_assistant_devices';
  static KEY_FIELD = 'deviceId';
  static MODEL = DeviceRegistration;
  static COLUMNS = {
    deviceId: 'device_id', label: 'label', receivesDigests: 'receives_digests', receivesInterrupts: 'receives_interrupts', createdAt: 'created_at',
  };
  static FLAG_FIELDS = ['receivesDigests', 'receivesInterrupts'];

  listAll() {
    return this._select('', [], { order: 'label ASC, device_id ASC' });
  }

  listForDigests() {
    return this._select('receives_digests = 1', [], { order: 'device_id ASC' });
  }

  listForInterrupts() {
    return this._select('receives_interrupts = 1', [], { order: 'device_id ASC' });
  }
}

module.exports = DeviceRegistrationRepository;
