const Enumeration = require('./Enumeration');

class RequestState extends Enumeration {
  static OPEN = 'Open';
  static ANSWERED = 'Answered';
  static WITHDRAWN = 'Withdrawn';
  static ALL = ['Open', 'Answered', 'Withdrawn'];
}

module.exports = RequestState;
