const AssistantEvents = require('./AssistantEvents');

class AssistantEventBus {
  constructor({ onError = null } = {}) {
    this._handlers = new Map();
    this._everything = new Set();
    this._onError = onError || ((error, { name }) => console.error(`personal-hub assistant: a ${name} subscriber failed:`, error && error.message));
  }

  subscribe(name, handler) {
    if (!AssistantEvents.has(name)) throw new Error(`Unknown assistant event "${name}"`);
    if (typeof handler !== 'function') throw new Error('subscribe needs a handler function');
    if (!this._handlers.has(name)) this._handlers.set(name, new Set());
    const handlers = this._handlers.get(name);
    const entry = { handler };
    handlers.add(entry);
    return () => handlers.delete(entry);
  }

  subscribeAll(handler) {
    if (typeof handler !== 'function') throw new Error('subscribeAll needs a handler function');
    const entry = { handler };
    this._everything.add(entry);
    return () => this._everything.delete(entry);
  }

  emit(name, payload = {}) {
    const missing = AssistantEvents.missingKeys(name, payload);
    if (missing.length) throw new Error(`${name} payload is missing ${missing.join(', ')}`);
    const plain = AssistantEventBus._plain(payload);
    const named = this._handlers.has(name) ? [...this._handlers.get(name)] : [];
    for (const entry of [...named, ...this._everything]) this._call(entry.handler, name, plain);
    return plain;
  }

  _call(handler, name, payload) {
    try {
      const result = handler(payload, name);
      if (result && typeof result.then === 'function') result.then(null, (error) => this._report(error, name, payload));
    } catch (error) {
      this._report(error, name, payload);
    }
  }

  _report(error, name, payload) {
    try { this._onError(error, { name, payload }); } catch (_) {}
  }

  static _plain(payload) {
    const plain = {};
    for (const [key, value] of Object.entries(payload)) plain[key] = AssistantEventBus._plainValue(value);
    return Object.freeze(plain);
  }

  static _plainValue(value) {
    if (Array.isArray(value)) return value.map((entry) => AssistantEventBus._plainValue(entry));
    if (value && typeof value.toJSON === 'function' && !(value instanceof Date)) return value.toJSON();
    return value;
  }
}

module.exports = AssistantEventBus;
