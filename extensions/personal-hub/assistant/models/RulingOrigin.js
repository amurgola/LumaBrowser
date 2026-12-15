const Enumeration = require('./Enumeration');

class RulingOrigin extends Enumeration {
  static CORRECTION = 'Correction';
  static USER = 'User';
  static PROFILE = 'Profile';
  static DEFAULT = 'Default';
  static ALL = ['Correction', 'User', 'Profile', 'Default'];

  static precedence(value) {
    const index = RulingOrigin.ALL.indexOf(value);
    return index < 0 ? RulingOrigin.ALL.length : index;
  }
}

module.exports = RulingOrigin;
