const Severity = require('../models/Severity');
const SignalNature = require('../models/SignalNature');
const SourceKind = require('../models/SourceKind');

class MachineSignal {
  static OUTAGE_CLAIMS = [Severity.CONFIRMED_OUTAGE, Severity.SUSPECTED_OUTAGE];

  static isMachine(item) {
    return !!item && !!item.sourceKind && item.sourceKind !== SourceKind.PERSON;
  }

  static provesOutage(item) {
    if (!MachineSignal.isMachine(item)) return false;
    return MachineSignal.OUTAGE_CLAIMS.includes(item.severityClaim) || item.signalNature === SignalNature.STATE;
  }

  static isEvent(item) {
    return MachineSignal.isMachine(item) && !MachineSignal.provesOutage(item) && !item.severityClaim;
  }
}

module.exports = MachineSignal;
