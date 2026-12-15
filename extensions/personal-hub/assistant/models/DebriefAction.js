const Enumeration = require('./Enumeration');

class DebriefAction extends Enumeration {
  static MAKE_TASK = 'MakeTask';
  static MARK_IMPORTANT = 'MarkImportant';
  static DISMISS = 'Dismiss';
  static BLOCK_SENDER = 'BlockSender';
  static DELEGATE = 'Delegate';
  static ALL = ['MakeTask', 'MarkImportant', 'Dismiss', 'BlockSender', 'Delegate'];
}

module.exports = DebriefAction;
