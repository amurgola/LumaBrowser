const Enumeration = require('./Enumeration');

class TaskState extends Enumeration {
  static OPEN = 'Open';
  static PARKED = 'Parked';
  static WAITING = 'Waiting';
  static DONE = 'Done';
  static ALL = ['Open', 'Parked', 'Waiting', 'Done'];
}

module.exports = TaskState;
