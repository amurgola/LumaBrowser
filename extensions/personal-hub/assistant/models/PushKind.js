const Enumeration = require('./Enumeration');

class PushKind extends Enumeration {
  static DIGEST = 'Digest';
  static INTERRUPT = 'Interrupt';
  static ALL = ['Digest', 'Interrupt'];
}

module.exports = PushKind;
