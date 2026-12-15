const Enumeration = require('./Enumeration');

class RulingRequestKind extends Enumeration {
  static REPLY_PERMISSION = 'ReplyPermission';
  static CHECK_BACK_TIME = 'CheckBackTime';
  static OVERDUE_DELEGATION = 'OverdueDelegation';
  static RESURFACED_TASK = 'ResurfacedTask';
  static SOURCE_TAG = 'SourceTag';
  static CORRELATION_CHECK = 'CorrelationCheck';
  static COLLISION = 'Collision';
  static ALL = ['ReplyPermission', 'CheckBackTime', 'OverdueDelegation', 'ResurfacedTask', 'SourceTag', 'CorrelationCheck', 'Collision'];
}

module.exports = RulingRequestKind;
