export default class ActivityText {
  static shortCaller(caller) {
    if (!caller) return '';
    return caller.replace(/^ext\./, '').replace(/^core\./, 'core: ');
  }

  static details(details) {
    if (details == null) return '(none)';
    try {
      return JSON.stringify(details, null, 2);
    } catch {
      return String(details);
    }
  }

  static resultClass(result) {
    return result ? `al-result-${result}` : 'al-result-info';
  }
}
