const MINIMUM_TEXT_CHARACTERS = 3;
const ENDS_A_SENTENCE = /[.!?]["')\]]*\s*$/;
const STARTS_THE_NEXT = /[.!?]["')\]]*[ \t]+$/;

export default class SuggestionTrigger {
  static at(text, selectionStart, selectionEnd) {
    const value = String(text || '');
    if (selectionStart !== selectionEnd) return null;
    const before = value.slice(0, selectionStart);
    const after = value.slice(selectionStart);
    if (before.trim().length < MINIMUM_TEXT_CHARACTERS) return null;
    if (!SuggestionTrigger.lineStartedBefore(before)) return null;
    if (!SuggestionTrigger.lineEndsAt(after)) return null;
    if (ENDS_A_SENTENCE.test(before) && !STARTS_THE_NEXT.test(before)) return null;
    return { before, after };
  }

  static lineStartedBefore(before) {
    return before.slice(before.lastIndexOf('\n') + 1).trim() !== '';
  }

  static lineEndsAt(after) {
    return after.split('\n', 1)[0].trim() === '';
  }
}
