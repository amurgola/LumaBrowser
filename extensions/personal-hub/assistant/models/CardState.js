const Enumeration = require('./Enumeration');

class CardState extends Enumeration {
  static QUEUED = 'Queued';
  static SHOWING = 'Showing';
  static RESOLVED = 'Resolved';
  static WITHDRAWN = 'Withdrawn';
  static ALL = ['Queued', 'Showing', 'Resolved', 'Withdrawn'];
}

module.exports = CardState;
