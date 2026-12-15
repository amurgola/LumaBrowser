const Enumeration = require('./Enumeration');

class Sound extends Enumeration {
  static BREAK_IN = 'BreakIn';
  static RULING = 'Ruling';
  static INTERVAL = 'Interval';
  static NONE = 'None';
  static ALL = ['BreakIn', 'Ruling', 'Interval', 'None'];
}

module.exports = Sound;
