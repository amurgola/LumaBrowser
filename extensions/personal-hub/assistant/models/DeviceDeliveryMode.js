const Enumeration = require('./Enumeration');

class DeviceDeliveryMode extends Enumeration {
  static DELIVER_ALL = 'DeliverAll';
  static HUB_DECIDES = 'HubDecides';
  static ALL = ['DeliverAll', 'HubDecides'];
}

module.exports = DeviceDeliveryMode;
