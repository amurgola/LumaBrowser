const Enumeration = require('./Enumeration');

class ReplyStatus extends Enumeration {
  static SENT = 'Sent';
  static FAILED = 'Failed';
  static ALL = ['Sent', 'Failed'];
}

module.exports = ReplyStatus;
