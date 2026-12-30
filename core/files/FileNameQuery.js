const GlobPattern = require('../shell/GlobPattern');

class FileNameQuery {
  static EXACT = 1;
  static STEM = 0.95;
  static PATTERN = 0.9;
  static PREFIX = 0.85;
  static WORD_STARTS = 0.7;
  static CONTAINS = 0.5;
  static WILDCARD = /[*?]/;

  static parse(text) {
    const written = String(text == null ? '' : text).trim();
    return written ? new FileNameQuery(written) : null;
  }

  constructor(text) {
    this._text = FileNameQuery.fold(text);
    this._pattern = FileNameQuery.WILDCARD.test(text) ? new RegExp(`^${GlobPattern.toSource(this._text)}$`) : null;
    this._words = this._text.split(/\s+/).filter(Boolean);
  }

  score(name) {
    const folded = FileNameQuery.fold(name);
    if (this._pattern) return this._pattern.test(folded) ? FileNameQuery.PATTERN : 0;
    if (!this._words.every((word) => folded.includes(word))) return 0;
    if (folded === this._text) return FileNameQuery.EXACT;
    if (FileNameQuery._stem(folded) === this._text) return FileNameQuery.STEM;
    if (folded.startsWith(this._text)) return FileNameQuery.PREFIX;
    return this._words.every((word) => FileNameQuery._startsAWord(folded, word)) ? FileNameQuery.WORD_STARTS : FileNameQuery.CONTAINS;
  }

  static fold(text) {
    return String(text || '').normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase();
  }

  static _stem(name) {
    const dot = name.lastIndexOf('.');
    return dot > 0 ? name.slice(0, dot) : name;
  }

  static _startsAWord(name, word) {
    for (let at = name.indexOf(word); at !== -1; at = name.indexOf(word, at + 1)) {
      if (at === 0 || !/[\p{L}\p{N}]/u.test(name[at - 1])) return true;
    }
    return false;
  }
}

module.exports = FileNameQuery;
