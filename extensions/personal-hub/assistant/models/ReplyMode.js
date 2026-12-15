const Enumeration = require('./Enumeration');

class ReplyMode extends Enumeration {
  static SILENT = 'Silent';
  static ASK_FOR_DETAIL = 'AskForDetail';
  static ACKNOWLEDGE = 'Acknowledge';
  static FULL_REPLY = 'FullReply';
  static ALL = ['Silent', 'AskForDetail', 'Acknowledge', 'FullReply'];
}

module.exports = ReplyMode;
