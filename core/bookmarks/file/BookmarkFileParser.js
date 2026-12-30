const HtmlTokenizer = require('../../shared/content/HtmlTokenizer');

class BookmarkFileParser {
  static SIGNATURE = /<!DOCTYPE\s+NETSCAPE-Bookmark-file|<DL[\s>]/i;

  static SIGNATURE_WITHIN = 4096;

  static STRUCTURE = new Set(['a', 'h3', 'dl', 'dt', 'dd', 'p', 'hr']);

  static MAX_DEPTH = 64;

  static parse(text) {
    const source = String(text || '');
    if (!BookmarkFileParser.SIGNATURE.test(source.slice(0, BookmarkFileParser.SIGNATURE_WITHIN))) {
      throw new Error('This file is not a bookmarks export. Choose the HTML file your other browser saved.');
    }
    return new BookmarkFileParser().execute(HtmlTokenizer.tokenize(source));
  }

  constructor() {
    this._root = [];
    this._open = [this._root];
    this._heading = null;
    this._titled = null;
  }

  execute(tokens) {
    for (const token of tokens) {
      if (token.type === 'text') this._readTitle(token.text);
      else if (BookmarkFileParser.STRUCTURE.has(token.name)) this._readTag(token);
    }
    this._endTitle();
    return this._root;
  }

  _readTitle(text) {
    if (this._titled) this._titled.title += text;
  }

  _readTag({ type, name, attributes }) {
    this._endTitle();
    if (name === 'dl') this._readList(type);
    else if (type === 'open' && name === 'h3') this._addFolder(attributes);
    else if (type === 'open' && name === 'a') this._addBookmark(attributes);
  }

  _readList(type) {
    if (type === 'open') this._open.push(this._listFor(this._heading));
    else if (this._open.length > 1) this._open.pop();
    this._heading = null;
  }

  _listFor(folder) {
    return folder && this._open.length <= BookmarkFileParser.MAX_DEPTH ? folder.children : this._currentList();
  }

  _currentList() {
    return this._open[this._open.length - 1];
  }

  _addFolder(attributes) {
    this._heading = {
      type: 'folder',
      title: '',
      createdAt: BookmarkFileParser._time(attributes.add_date),
      toolbar: BookmarkFileParser._isTrue(attributes.personal_toolbar_folder),
      unfiled: BookmarkFileParser._isTrue(attributes.unfiled_bookmarks_folder),
      children: [],
    };
    this._startTitle(this._heading);
  }

  _addBookmark(attributes) {
    this._heading = null;
    this._startTitle({
      type: 'bookmark',
      title: '',
      url: (attributes.href || '').trim(),
      createdAt: BookmarkFileParser._time(attributes.add_date),
    });
  }

  _startTitle(node) {
    this._currentList().push(node);
    this._titled = node;
  }

  _endTitle() {
    if (this._titled) this._titled.title = this._titled.title.replace(/\s+/g, ' ').trim();
    this._titled = null;
  }

  static _isTrue(value) {
    return String(value || '').toLowerCase() === 'true';
  }

  static _time(seconds) {
    const milliseconds = Number(seconds) * 1000;
    return milliseconds > 0 && milliseconds <= Date.now() ? new Date(milliseconds).toISOString() : null;
  }
}

module.exports = BookmarkFileParser;
