const Enumeration = require('./Enumeration');

class PrioritySource extends Enumeration {
  static UNSET = 'Unset';
  static USER = 'User';
  static INFERRED = 'Inferred';
  static ALL = ['Unset', 'User', 'Inferred'];
}

module.exports = PrioritySource;
