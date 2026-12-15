const Enumeration = require('./Enumeration');

class FocusSessionState extends Enumeration {
  static WORKING = 'Working';
  static BREAK = 'Break';
  static ENDED = 'Ended';
  static SKIPPED = 'Skipped';
  static ALL = ['Working', 'Break', 'Ended', 'Skipped'];
}

module.exports = FocusSessionState;
