const Enumeration = require('./Enumeration');

class IntervalKind extends Enumeration {
  static WORK = 'Work';
  static BREAK = 'Break';
  static ALL = ['Work', 'Break'];
}

module.exports = IntervalKind;
