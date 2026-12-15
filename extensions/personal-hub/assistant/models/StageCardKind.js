const Enumeration = require('./Enumeration');

class StageCardKind extends Enumeration {
  static INTERRUPT = 'Interrupt';
  static OVERDUE_DELEGATION = 'OverdueDelegation';
  static RULING = 'Ruling';
  static RESURFACED_TASK = 'ResurfacedTask';
  static DELEGATION = 'Delegation';
  static DEBRIEF = 'Debrief';
  static END_NOTE = 'EndNote';
  static NEXT_TASK = 'NextTask';
  static ALL = ['Interrupt', 'OverdueDelegation', 'Ruling', 'ResurfacedTask', 'Delegation', 'Debrief', 'EndNote', 'NextTask'];

  static order(value) {
    const index = StageCardKind.ALL.indexOf(value);
    return index < 0 ? StageCardKind.ALL.length : index;
  }
}

module.exports = StageCardKind;
