const Enumeration = require('./Enumeration');

class ReplyBlockReason extends Enumeration {
  static NO_CONTACT = 'NoContact';
  static NO_POLICY = 'NoPolicy';
  static NOT_TOLD = 'NotTold';
  static SILENT = 'Silent';
  static NOT_ALLOWED_BY_MODE = 'NotAllowedByMode';
  static NO_CHANNEL = 'NoChannel';
  static SEND_FAILED = 'SendFailed';
  static REPLIES_OFF = 'RepliesOff';
  static NOT_A_PERSON = 'NotAPerson';
  static ALREADY_REPLIED = 'AlreadyReplied';
  static NO_TEXT = 'NoText';
  static NO_DISCLOSURE = 'NoDisclosure';
  static ALL = [
    'NoContact', 'NoPolicy', 'NotTold', 'Silent', 'NotAllowedByMode', 'NoChannel', 'SendFailed',
    'RepliesOff', 'NotAPerson', 'AlreadyReplied', 'NoText', 'NoDisclosure',
  ];
}

module.exports = ReplyBlockReason;
