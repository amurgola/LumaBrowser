const Enumeration = require('./Enumeration');

class TimeWindow extends Enumeration {
  static WORK_HOURS = 'WorkHours';
  static AFTER_HOURS = 'AfterHours';
  static WEEKEND = 'Weekend';
  static ALL = ['WorkHours', 'AfterHours', 'Weekend'];
}

module.exports = TimeWindow;
