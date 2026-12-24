export default class ConsoleLog {
  static LIMIT = 300;
  static LEVELS = ['error', 'warning', 'info', 'log'];

  constructor() {
    this._entries = [];
    this._serial = 0;
  }

  add(entry) {
    const next = ConsoleLog._normalized(entry);
    const last = this._entries[this._entries.length - 1];
    if (last && ConsoleLog._same(last, next)) { last.count += 1; return; }
    this._entries.push({ ...next, id: ++this._serial, count: 1 });
    if (this._entries.length > ConsoleLog.LIMIT) this._entries.shift();
  }

  clear() {
    this._entries = [];
  }

  get size() {
    return this._entries.length;
  }

  errorCount() {
    return this._entries.filter((entry) => entry.level === 'error').length;
  }

  errorsInFiles() {
    return this._entries.filter((entry) => entry.level === 'error' && entry.path && entry.line > 0)
      .map(({ path, line, message }) => ({ path, line, message }));
  }

  rows() {
    return this._entries.map((entry) => ({
      key: entry.id,
      level: entry.level,
      text: entry.message,
      where: ConsoleLog._where(entry),
      path: entry.path,
      line: entry.line,
      count: entry.count > 1 ? String(entry.count) : '',
      isError: entry.level === 'error',
    }));
  }

  static _normalized(entry) {
    const e = entry || {};
    return {
      level: ConsoleLog.LEVELS.includes(e.level) ? e.level : 'log',
      message: String(e.message == null ? '' : e.message),
      url: String(e.url || ''),
      path: String(e.path || ''),
      line: Number(e.line) > 0 ? Number(e.line) : 0,
    };
  }

  static _same(a, b) {
    return a.level === b.level && a.message === b.message && a.url === b.url && a.line === b.line;
  }

  static _where(entry) {
    const source = entry.path || entry.url.replace(/^https?:\/\//, '');
    if (!source) return '';
    return entry.line ? `${source}:${entry.line}` : source;
  }
}
