const Enumeration = require('./Enumeration');

class FirstAction extends Enumeration {
  static DELEGATE = 'Delegate';
  static HANDLE = 'Handle';
  static ALL = ['Delegate', 'Handle'];
}

module.exports = FirstAction;
