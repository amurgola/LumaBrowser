const Enumeration = require('./Enumeration');

class CardInputKind extends Enumeration {
  static TIME = 'Time';
  static DURATION = 'Duration';
  static TEXT = 'Text';
  static CHOICE = 'Choice';
  static ALL = ['Time', 'Duration', 'Text', 'Choice'];
}

module.exports = CardInputKind;
