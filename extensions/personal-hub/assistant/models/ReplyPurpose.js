const Enumeration = require('./Enumeration');

class ReplyPurpose extends Enumeration {
  static HOLD = 'Hold';
  static ASK_FOR_DETAIL = 'AskForDetail';
  static ACKNOWLEDGE = 'Acknowledge';
  static FULL_REPLY = 'FullReply';
  static HANDOFF = 'Handoff';
  static KNOWN_ISSUE = 'KnownIssue';
  static ALL = ['Hold', 'AskForDetail', 'Acknowledge', 'FullReply', 'Handoff', 'KnownIssue'];
}

module.exports = ReplyPurpose;
