const Enumeration = require('./Enumeration');

class DebriefState extends Enumeration {
  static HELD = 'Held';
  static SHOWN = 'Shown';
  static ANSWERED = 'Answered';
  static DIGESTED = 'Digested';
  static SUPERSEDED = 'Superseded';
  static ALL = ['Held', 'Shown', 'Answered', 'Digested', 'Superseded'];
}

module.exports = DebriefState;
