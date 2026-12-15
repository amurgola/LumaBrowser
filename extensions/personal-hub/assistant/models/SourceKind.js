const Enumeration = require('./Enumeration');

class SourceKind extends Enumeration {
  static PERSON = 'Person';
  static MONITOR = 'Monitor';
  static SCHEDULED_TASK = 'ScheduledTask';
  static PLATFORM = 'Platform';
  static ALL = ['Person', 'Monitor', 'ScheduledTask', 'Platform'];
}

module.exports = SourceKind;
