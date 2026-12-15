const Enumeration = require('./Enumeration');

class SignalNature extends Enumeration {
  static STATE = 'State';
  static EVENTS = 'Events';
  static ALL = ['State', 'Events'];
}

module.exports = SignalNature;
