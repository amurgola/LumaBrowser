const Enumeration = require('./Enumeration');

class TaskOrigin extends Enumeration {
  static BOARD = 'Board';
  static HUB = 'Hub';
  static INCIDENT = 'Incident';
  static ITEM = 'Item';
  static RECURRING = 'Recurring';
  static SESSION = 'Session';
  static ALL = ['Board', 'Hub', 'Incident', 'Item', 'Recurring', 'Session'];
}

module.exports = TaskOrigin;
