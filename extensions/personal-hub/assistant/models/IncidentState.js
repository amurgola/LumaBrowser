const Enumeration = require('./Enumeration');

class IncidentState extends Enumeration {
  static SUSPECTED = 'Suspected';
  static CONFIRMED = 'Confirmed';
  static RESOLVED = 'Resolved';
  static ALL = ['Suspected', 'Confirmed', 'Resolved'];
}

module.exports = IncidentState;
