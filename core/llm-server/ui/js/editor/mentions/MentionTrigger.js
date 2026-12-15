const AFTER_AT = /(^|\s)@([^\s@][^@\n]*|)$/;
const MAX_CHARACTERS = 300;

export default class MentionTrigger {
  static at(text, selectionStart, selectionEnd) {
    if (selectionStart !== selectionEnd) return null;
    const before = text.slice(Math.max(0, selectionStart - MAX_CHARACTERS - 2), selectionStart);
    const match = AFTER_AT.exec(before);
    if (!match) return null;
    return { query: match[2], start: selectionStart - match[2].length - 1, end: selectionStart };
  }
}
