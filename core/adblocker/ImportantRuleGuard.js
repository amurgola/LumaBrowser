class ImportantRuleGuard {
  static install(blocker, isSiteOff) {
    const match = blocker.match;
    blocker.match = function matchUnlessSiteOff(request, ...args) {
      const result = match.call(this, request, ...args);
      if (!result.match || !result.filter.isImportant() || !isSiteOff(ImportantRuleGuard._pageHost(request))) return result;
      return { ...result, match: false, redirect: undefined };
    };
    return blocker;
  }

  static _pageHost(request) {
    const { referrer } = request._originalRequestDetails || {};
    return URL.canParse(referrer) ? new URL(referrer).hostname : '';
  }
}

module.exports = ImportantRuleGuard;
