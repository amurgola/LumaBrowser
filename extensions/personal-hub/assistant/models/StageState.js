const Enumeration = require('./Enumeration');

class StageState extends Enumeration {
  static IDLE = 'Idle';
  static WORKING = 'Working';
  static BREAK = 'Break';
  static INTERRUPTED = 'Interrupted';
  static RULING = 'Ruling';
  static END_NOTE = 'EndNote';
  static DEBRIEF = 'Debrief';
  static NEXT_TASK = 'NextTask';
  static ALL = ['Idle', 'Working', 'Break', 'Interrupted', 'Ruling', 'EndNote', 'Debrief', 'NextTask'];
}

module.exports = StageState;
