class UsageLevel {
  static COUNTS = 'counts';
  static MODELS = 'models';
  static VERBOSE = 'verbose';

  static ALL = [UsageLevel.COUNTS, UsageLevel.MODELS, UsageLevel.VERBOSE];
  static DEFAULT = UsageLevel.COUNTS;

  static normalize(level) {
    return UsageLevel.ALL.includes(level) ? level : UsageLevel.DEFAULT;
  }

  static tracksModels(level) {
    return UsageLevel._atLeast(level, UsageLevel.MODELS);
  }

  static logsRequests(level) {
    return UsageLevel._atLeast(level, UsageLevel.VERBOSE);
  }

  static _atLeast(level, floor) {
    return UsageLevel.ALL.indexOf(UsageLevel.normalize(level)) >= UsageLevel.ALL.indexOf(floor);
  }
}

module.exports = UsageLevel;
