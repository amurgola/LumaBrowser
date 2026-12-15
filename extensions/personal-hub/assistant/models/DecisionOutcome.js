const Enumeration = require('./Enumeration');

class DecisionOutcome extends Enumeration {
  static INTERRUPT = 'Interrupt';
  static DIGEST = 'Digest';
  static DEBRIEF = 'Debrief';
  static PARK = 'Park';
  static DROP = 'Drop';
  static ALL = ['Interrupt', 'Digest', 'Debrief', 'Park', 'Drop'];
}

module.exports = DecisionOutcome;
