const Enumeration = require('./Enumeration');

class DelegationState extends Enumeration {
  static WAITING = 'Waiting';
  static ANSWERED = 'Answered';
  static OVERDUE = 'Overdue';
  static DONE = 'Done';
  static ALL = ['Waiting', 'Answered', 'Overdue', 'Done'];
}

module.exports = DelegationState;
