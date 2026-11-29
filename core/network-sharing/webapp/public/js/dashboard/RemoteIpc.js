import PairingToken from '../transport/PairingToken.js';

export default class RemoteIpc {
  static INVOKE_URL = '/sharing/dashboard/invoke';
  static EVENTS_URL = '/sharing/dashboard/events';
  static EVENT_TYPE = 'ipc';

  constructor({ win }) {
    this._win = win;
    this._token = new PairingToken({ storage: win.localStorage, doc: win.document });
    this._listeners = new Map();
    this._source = null;
  }

  async invoke(channel, ...args) {
    let res;
    try {
      res = await this._win.fetch(RemoteIpc.INVOKE_URL, this._request(channel, args));
    } catch (err) {
      return { success: false, error: (err && err.message) || 'The host could not be reached.' };
    }
    const reply = await RemoteIpc._json(res);
    if (!res.ok) return { success: false, error: (reply && reply.error) || `The host answered ${res.status}.` };
    if (reply && reply.openUrl) this._openHere(reply.openUrl);
    return reply;
  }

  on(channel, listener) {
    if (!this._listeners.has(channel)) this._listeners.set(channel, new Set());
    this._listeners.get(channel).add(listener);
    this._ensureSource();
  }

  removeListener(channel, listener) {
    const set = this._listeners.get(channel);
    if (set) set.delete(listener);
  }

  _request(channel, args) {
    const headers = { 'Content-Type': 'application/json' };
    const token = this._token.get();
    if (token) headers.Authorization = `Bearer ${token}`;
    return { method: 'POST', credentials: 'same-origin', headers, body: JSON.stringify({ channel, args }) };
  }

  _ensureSource() {
    if (this._source || typeof this._win.EventSource !== 'function') return;
    this._source = new this._win.EventSource(RemoteIpc.EVENTS_URL, { withCredentials: true });
    this._source.addEventListener(RemoteIpc.EVENT_TYPE, (event) => this._dispatch(event));
  }

  _dispatch(event) {
    let message;
    try {
      message = JSON.parse(event.data);
    } catch (_) {
      return;
    }
    const set = message && this._listeners.get(message.channel);
    if (!set) return;
    for (const listener of [...set]) {
      try { listener(null, message.payload); } catch (err) { console.error('[dashboard] event listener failed', err); }
    }
  }

  _openHere(url) {
    try { this._win.open(url, '_blank', 'noopener'); } catch (_) {}
  }

  static async _json(res) {
    try {
      return await res.json();
    } catch (_) {
      return null;
    }
  }
}
