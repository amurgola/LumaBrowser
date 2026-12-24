export default class ReadmeVault {
  static NUL = String.fromCharCode(0);

  static BREAK = ReadmeVault.NUL + 'N' + ReadmeVault.NUL;

  static TOKEN = new RegExp(ReadmeVault.NUL + '(?:N|[BI](\\d+))' + ReadmeVault.NUL, 'g');

  static BLOCK_LINE = new RegExp('^' + ReadmeVault.NUL + 'B\\d+' + ReadmeVault.NUL + '$');

  constructor() {
    this._items = [];
  }

  static sanitize(source) {
    return source.split(ReadmeVault.NUL).join('');
  }

  stash(html, plain = '') {
    return this._store('I', html, plain);
  }

  stashBlock(html) {
    return this._store('B', html, '');
  }

  static isTokenLine(line) {
    return ReadmeVault.BLOCK_LINE.test(line);
  }

  restore(html) {
    return html.replace(ReadmeVault.TOKEN, (_m, index) =>
      (index === undefined ? '<br>' : this.restore(this._items[Number(index)].html)));
  }

  toPlain(text) {
    return text.replace(ReadmeVault.TOKEN, (_m, index) =>
      (index === undefined ? ' ' : this.toPlain(this._items[Number(index)].plain)));
  }

  _store(kind, html, plain) {
    return ReadmeVault.NUL + kind + (this._items.push({ html, plain }) - 1) + ReadmeVault.NUL;
  }
}
