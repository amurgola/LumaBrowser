import EditorClient from '../../../core/llm-server/ui/js/editor/EditorClient.js';

export default class HostEditorCalls {
  static SERVICE = 'http://luma-ide/api/editor/';
  static TIMEOUT_MS = 30000;
  static NO_ANSWER = 'LumaBrowser did not answer.';

  constructor(host, win = window) {
    this._host = host;
    this._win = win;
    this._waiting = new Map();
    this._lastId = 0;
  }

  client() {
    return new EditorClient(new URL(HostEditorCalls.SERVICE), (url, init) => this._call(url, init || {}));
  }

  settle(p) {
    const call = this._take(p && p.requestId);
    if (call) call.resolve({ status: p.status, json: async () => p.body });
  }

  failAll(reason) {
    for (const requestId of [...this._waiting.keys()]) this._fail(requestId, reason);
  }

  _call(url, { method, body, signal }) {
    return new Promise((resolve, reject) => {
      this._lastId += 1;
      const requestId = `page-${this._lastId}`;
      const timer = this._win.setTimeout(() => this._fail(requestId, HostEditorCalls.NO_ANSWER), HostEditorCalls.TIMEOUT_MS);
      this._waiting.set(requestId, { resolve, reject, timer });
      if (signal) signal.addEventListener('abort', () => this._abandon(requestId), { once: true });
      this._send('editor-request', { requestId, method: method || 'GET', path: HostEditorCalls._pathOf(url), body: body ? JSON.parse(body) : undefined });
    });
  }

  _abandon(requestId) {
    if (!this._waiting.has(requestId)) return;
    this._send('editor-cancel', { requestId });
    this._fail(requestId, 'The call was dropped.');
  }

  _fail(requestId, reason) {
    const call = this._take(requestId);
    if (call) call.reject(new Error(reason));
  }

  _take(requestId) {
    const call = this._waiting.get(requestId);
    if (!call) return null;
    this._waiting.delete(requestId);
    this._win.clearTimeout(call.timer);
    return call;
  }

  _send(type, payload) {
    this._host.send('bridge', { type, payload });
  }

  static _pathOf(url) {
    return String(url).slice(HostEditorCalls.SERVICE.length);
  }
}
