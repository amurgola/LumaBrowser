class TtsSentenceFilter {
  static SENTENCE_END = /(?<=[.!?])(?=[^.!?])/u;
  static READABLE = /[\p{L}\p{N}]/u;

  static speakable(text) {
    return String(text || '')
      .split(TtsSentenceFilter.SENTENCE_END)
      .filter((sentence) => TtsSentenceFilter.READABLE.test(sentence))
      .join('')
      .trim();
  }
}

module.exports = TtsSentenceFilter;
