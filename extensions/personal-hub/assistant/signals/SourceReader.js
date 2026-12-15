const SourceKind = require('../models/SourceKind');
const ItemIntake = require('./ItemIntake');

class SourceReader {
  static TIMEOUT_MS = 20000;
  static READ_SCOPES = ['conversation', 'mail'];

  constructor({ items, read = null, isMail = () => false, now = () => new Date(), timeoutMs = SourceReader.TIMEOUT_MS, onError = () => {} }) {
    this._items = items;
    this._read = read;
    this._isMail = isMail;
    this._now = now;
    this._timeoutMs = timeoutMs;
    this._onError = onError;
  }

  wants(item) {
    if (!this._read || !item || item.sourceKind !== SourceKind.PERSON || !item.threadId || item.sourceReadAt) return false;
    return !String(item.content || '').trim() || this._mailBehind(item.threadId);
  }

  async read(item) {
    if (!this.wants(item)) return item;
    const text = await this._readWithinLimit(item.threadId);
    return text ? this._keep(item, text) : item;
  }

  _mailBehind(threadId) {
    try {
      return !!this._isMail(threadId);
    } catch (error) {
      this._onError(error);
      return false;
    }
  }

  async _readWithinLimit(threadId) {
    let timer = null;
    const limit = new Promise((resolve) => { timer = setTimeout(() => resolve(null), this._timeoutMs); });
    try {
      return SourceReader._textOf(await Promise.race([this._readFresh(threadId), limit]));
    } catch (error) {
      this._onError(error);
      return '';
    } finally {
      clearTimeout(timer);
    }
  }

  async _readFresh(threadId) {
    const askedAt = this._now().toISOString();
    const answer = await this._read(threadId);
    if (SourceReader._textOf(answer) || !SourceReader._keptBefore(answer, askedAt)) return answer;
    return this._read(threadId, { force: true });
  }

  static _keptBefore(answer, askedAt) {
    const takenAt = answer && answer.snapshot && answer.snapshot.takenAt;
    return !!takenAt && takenAt < askedAt;
  }

  static _textOf(answer) {
    const snapshot = answer && answer.snapshot;
    if (!snapshot || snapshot.fresh === false || !SourceReader.READ_SCOPES.includes(snapshot.scope)) return '';
    return String(snapshot.text || '').trim();
  }

  _keep(item, text) {
    const content = [String(item.content || '').trim(), text].filter(Boolean).join('\n\n').slice(0, ItemIntake.MAX_CONTENT);
    return this._items.update(item.id, { content, sourceReadAt: this._now().toISOString() });
  }
}

module.exports = SourceReader;
