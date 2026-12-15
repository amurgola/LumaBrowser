const Enumeration = require('./Enumeration');

class FocusState extends Enumeration {
  static WORKING = 'Working';
  static BREAK = 'Break';
  static IDLE = 'Idle';
  static ALL = ['Working', 'Break', 'Idle'];
}

module.exports = FocusState;
