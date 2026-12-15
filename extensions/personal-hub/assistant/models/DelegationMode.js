const Enumeration = require('./Enumeration');

class DelegationMode extends Enumeration {
  static WATCH_ONLY = 'WatchOnly';
  static REACH_OUT = 'ReachOut';
  static ALL = ['WatchOnly', 'ReachOut'];
}

module.exports = DelegationMode;
