const Enumeration = require('./Enumeration');

class BoundaryKind extends Enumeration {
  static END = 'End';
  static SKIP = 'Skip';
  static IDLE = 'Idle';
  static ALL = ['End', 'Skip', 'Idle'];
}

module.exports = BoundaryKind;
