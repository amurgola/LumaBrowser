const crypto = require('crypto');

class SharingEventLog {
  static CAPACITY = 200;
  static MAX_TITLE = 120;
  static MAX_BODY = 400;

  constructor({ capacity = SharingEventLog.CAPACITY, now = () => Date.now(), bootId = null } = {}) {
    this._capacity = capacity;
    this._now = now;
    this._boot = bootId || crypto.randomBytes(4).toString('hex');
    this._seq = 0;
    this._events = [];
    this._listeners = new Set();
  }

  publish(fields = {}) {
    const event = this._eventFrom(fields);
    this._remember(event);
    this._announce(event);
    return event;
  }

  since(lastEventId) {
    const position = this._positionAfter(lastEventId);
    return this._events.slice(position);
  }

  subscribe(listener) {
    if (typeof listener !== 'function') return () => {};
    this._listeners.add(listener);
    return () => this._listeners.delete(listener);
  }

  _eventFrom({ kind, title, body, path, owner }) {
    this._seq += 1;
    return {
      id: `${this._boot}-${this._seq}`,
      kind: String(kind || 'alert'),
      title: SharingEventLog._clip(title, SharingEventLog.MAX_TITLE),
      body: SharingEventLog._clip(body, SharingEventLog.MAX_BODY),
      time: new Date(this._now()).toISOString(),
      path: typeof path === 'string' && path.startsWith('/') ? path : '/',
      owner: owner || null,
    };
  }

  _remember(event) {
    this._events.push(event);
    if (this._events.length > this._capacity) this._events.splice(0, this._events.length - this._capacity);
  }

  _announce(event) {
    for (const listener of this._listeners) {
      try { listener(event); } catch (_) {}
    }
  }

  _positionAfter(lastEventId) {
    const text = String(lastEventId || '').trim();
    if (!text) return this._events.length;
    const [boot, seqText] = text.split('-');
    if (boot !== this._boot) return 0;
    const seq = Number(seqText);
    if (!Number.isInteger(seq)) return this._events.length;
    const index = this._events.findIndex((event) => SharingEventLog._seqOf(event) > seq);
    return index === -1 ? this._events.length : index;
  }

  static _seqOf(event) {
    return Number(event.id.split('-')[1]);
  }

  static _clip(value, max) {
    const text = String(value == null ? '' : value).replace(/\s+/g, ' ').trim();
    return text.length > max ? `${text.slice(0, max - 3)}...` : text;
  }
}

module.exports = SharingEventLog;
