const Enumeration = require('./Enumeration');

class ReplyChannel extends Enumeration {
  static SAME_THREAD = 'SameThread';
  static EMAIL = 'Email';
  static TEXT = 'Text';
  static ALL = ['SameThread', 'Email', 'Text'];
}

module.exports = ReplyChannel;
