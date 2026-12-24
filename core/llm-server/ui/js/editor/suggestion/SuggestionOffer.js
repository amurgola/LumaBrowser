const NEXT_WORD = /^\s*(?:[\p{L}\p{N}_]+|[^\s\p{L}\p{N}_]+)[.,;:!?)\]"']*/u;

export default class SuggestionOffer {
  constructor(at, suggestion = '') {
    this.before = at.before;
    this.after = at.after;
    this.suggestion = suggestion;
  }

  answeredWith(suggestion) {
    return new SuggestionOffer(this, String(suggestion || ''));
  }

  typedSince(text, cursor) {
    const typedLength = text.length - this.before.length - this.after.length;
    if (typedLength < 0 || cursor !== this.before.length + typedLength) return null;
    if (!text.startsWith(this.before) || !text.endsWith(this.after)) return null;
    return text.slice(this.before.length, cursor);
  }

  remainderAt(text, cursor) {
    const typed = this.typedSince(text, cursor);
    if (typed == null || !this.suggestion.startsWith(typed)) return '';
    return this.suggestion.slice(typed.length);
  }

  static nextWord(remainder) {
    const word = String(remainder || '').match(NEXT_WORD);
    return word ? word[0] : '';
  }
}
