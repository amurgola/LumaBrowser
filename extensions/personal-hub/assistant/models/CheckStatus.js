const Enumeration = require('./Enumeration');

class CheckStatus extends Enumeration {
  static HEALTHY = 'Healthy';
  static FAILING = 'Failing';
  static ERROR = 'Error';
  static ALL = ['Healthy', 'Failing', 'Error'];
}

module.exports = CheckStatus;
