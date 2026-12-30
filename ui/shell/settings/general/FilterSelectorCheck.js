export default class FilterSelectorCheck {
  static HIDING_RULE = /#@?#(.+)$/;

  static NOT_A_SELECTOR = /^(\+js\(|\^)/;

  static STYLE_SUFFIX = /:style\(.*\)$/;

  static invalidLines(text) {
    return String(text || '').split('\n')
      .map((line, index) => ({ number: index + 1, selector: FilterSelectorCheck._selector(line.trim()) }))
      .filter(({ selector }) => selector && !FilterSelectorCheck._isValid(selector))
      .map(({ number }) => number);
  }

  static _selector(line) {
    if (line.startsWith('!')) return null;
    const match = FilterSelectorCheck.HIDING_RULE.exec(line);
    if (!match || FilterSelectorCheck.NOT_A_SELECTOR.test(match[1])) return null;
    return match[1].replace(FilterSelectorCheck.STYLE_SUFFIX, '');
  }

  static _isValid(selector) {
    try {
      document.createDocumentFragment().querySelector(selector);
      return true;
    } catch (_) {
      return false;
    }
  }
}
