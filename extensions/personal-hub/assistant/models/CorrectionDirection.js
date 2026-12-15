const Enumeration = require('./Enumeration');

class CorrectionDirection extends Enumeration {
  static SHOULD_HAVE_INTERRUPTED = 'ShouldHaveInterrupted';
  static SHOULD_HAVE_WAITED = 'ShouldHaveWaited';
  static ALL = ['ShouldHaveInterrupted', 'ShouldHaveWaited'];
}

module.exports = CorrectionDirection;
