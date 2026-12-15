const Enumeration = require('./Enumeration');

class WhoIsNeeded extends Enumeration {
  static USER = 'User';
  static OTHER = 'Other';
  static UNCLEAR = 'Unclear';
  static ALL = ['User', 'Other', 'Unclear'];
}

module.exports = WhoIsNeeded;
