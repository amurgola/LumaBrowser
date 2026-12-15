const Enumeration = require('./Enumeration');

class EvidenceKind extends Enumeration {
  static INVESTIGATION = 'Investigation';
  static REPORT = 'Report';
  static MESSAGE = 'Message';
  static NOTE = 'Note';
  static ALL = ['Investigation', 'Report', 'Message', 'Note'];
}

module.exports = EvidenceKind;
