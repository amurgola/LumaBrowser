class UserFilters {
  static inspect(text, invalidSelectors = []) {
    const { parseFilter } = require('@ghostery/adblocker-electron');
    const refused = new Set(invalidSelectors);
    const rules = [];
    const rejected = [];
    String(text || '').split('\n').forEach((raw, index) => {
      const rule = raw.trim();
      const line = index + 1;
      if (UserFilters._isRemark(rule)) return;
      if (!refused.has(line) && UserFilters._applies(parseFilter(rule))) rules.push(rule);
      else rejected.push({ line, text: rule });
    });
    return { rules, rejected };
  }

  static _isRemark(rule) {
    return rule === '' || rule.startsWith('!') || /^#(\s|$)/.test(rule) || rule.startsWith('[Adblock');
  }

  static _applies(filter) {
    if (!filter) return false;
    if (filter.isCosmeticFilter()) return !filter.isExtended() && !filter.isHtmlFiltering();
    return !filter.isHtmlFilteringRule() && !filter.isRemoveParam() && !UserFilters._neverMatches(filter);
  }

  static _neverMatches(filter) {
    return !filter.isRegex() && /\s/.test(filter.getFilter());
  }
}

module.exports = UserFilters;
