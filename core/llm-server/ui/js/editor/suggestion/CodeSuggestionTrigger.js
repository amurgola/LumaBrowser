const ONLY_CLOSERS = /^[\s)\]}'"`;,]*$/;

export default class CodeSuggestionTrigger {
  static at(text, selectionStart, selectionEnd) {
    const value = String(text || '');
    if (selectionStart !== selectionEnd) return null;
    if (!value.trim()) return null;
    const before = value.slice(0, selectionStart);
    const after = value.slice(selectionStart);
    if (!ONLY_CLOSERS.test(after.split('\n', 1)[0])) return null;
    return { before, after };
  }
}
