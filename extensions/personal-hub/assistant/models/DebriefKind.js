const Enumeration = require('./Enumeration');

class DebriefKind extends Enumeration {
  static CLASSIFY = 'Classify';
  static CONFIRM = 'Confirm';
  static INFORM = 'Inform';
  static ALL = ['Classify', 'Confirm', 'Inform'];
}

module.exports = DebriefKind;
