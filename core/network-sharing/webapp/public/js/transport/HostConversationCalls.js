import StreamFrames from './StreamFrames.js';

export default class HostConversationCalls {
  static CLIENT_URL = '/sharing/client';
  static INVOKE_URL = '/sharing/conversations/invoke';
  static EVENTS_URL = '/sharing/conversations/events';
  static CHANGES_EVENT = 'conversations';
  static TURN_EVENT = 'turn';

  constructor({ http, win }) {
    this._http = http;
    this._win = win;
  }

  async enabled() {
    try {
      const res = await this._http.authed(HostConversationCalls.CLIENT_URL, { cache: 'no-store' });
      if (!res.ok) return false;
      const info = await res.json();
      return !!(info && info.conversations === true);
    } catch (_) {
      return false;
    }
  }

  async invoke(method, ...args) {
    let res;
    try {
      res = await this._http.authed(HostConversationCalls.INVOKE_URL, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ method, args }),
      });
    } catch (err) {
      return { success: false, error: (err && err.message) || 'The host could not be reached.' };
    }
    this._http.throwIfUnauthorized(res);
    const reply = await res.json().catch(() => null);
    if (!res.ok) return { success: false, error: (reply && reply.error) || `The host answered ${res.status}.` };
    return reply || { success: false, error: 'empty reply' };
  }

  watch(handlers) {
    if (typeof this._win.EventSource !== 'function') return () => {};
    const source = new this._win.EventSource(HostConversationCalls.EVENTS_URL, { withCredentials: true });
    const listen = (type, fn) => source.addEventListener(type, (event) => {
      const payload = StreamFrames.json(event.data);
      if (payload && typeof fn === 'function') fn(payload);
    });
    listen(HostConversationCalls.CHANGES_EVENT, handlers.onChange);
    listen(HostConversationCalls.TURN_EVENT, handlers.onTurn);
    return () => source.close();
  }

  async follow(conversationId, signal) {
    const res = await this._http.authed('/sharing/conversations/' + encodeURIComponent(conversationId) + '/live', { cache: 'no-store', signal });
    this._http.throwIfUnauthorized(res);
    return res.status === 200 && res.body ? res : null;
  }
}
