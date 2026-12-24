class SessionEditorCalls {
  static SUGGESTION_PATH = 'tools/suggestion';
  static NO_SUGGESTION = { status: 200, reply: { success: true, data: { suggestion: '' } } };
  static NOT_READY = { status: 503, reply: { success: false, error: 'The editor service is not up yet.' } };

  constructor(session, getEditor) {
    this._session = session;
    this._getEditor = getEditor || (() => null);
    this._running = new Map();
  }

  async request(p) {
    const requestId = p.requestId ? String(p.requestId) : '';
    if (!requestId) return this._session.fail('editor-request needs a requestId', 'bad-request');
    const controller = this._start(requestId);
    const answer = await this._answer(p, controller.signal);
    if (this._running.get(requestId) !== controller) return undefined;
    this._running.delete(requestId);
    return this._session.send('editor-response', { requestId, status: answer.status, body: answer.reply });
  }

  cancel(p) {
    const requestId = p.requestId ? String(p.requestId) : '';
    const controller = this._running.get(requestId);
    if (!controller) return;
    this._running.delete(requestId);
    controller.abort();
  }

  stop() {
    const running = [...this._running.values()];
    this._running.clear();
    for (const controller of running) controller.abort();
  }

  _start(requestId) {
    this.cancel({ requestId });
    const controller = new AbortController();
    this._running.set(requestId, controller);
    return controller;
  }

  async _answer(p, signal) {
    const editor = this._getEditor();
    if (!editor || typeof editor.call !== 'function') return SessionEditorCalls.NOT_READY;
    if (SessionEditorCalls._asksForSuggestion(p) && this._holdsSuggestions(editor)) return SessionEditorCalls.NO_SUGGESTION;
    return editor.call({ method: p.method, path: p.path, body: p.body, signal });
  }

  static _asksForSuggestion(p) {
    return String(p.method).toUpperCase() === 'POST' && String(p.path || '').replace(/^\/+/, '') === SessionEditorCalls.SUGGESTION_PATH;
  }

  _holdsSuggestions(editor) {
    if (this._session.turnActive) return true;
    const allowed = editor.capabilities();
    return !!allowed && !allowed.sidePromptsKept && this._session.holdsPromptCacheOn(allowed.model);
  }
}

module.exports = SessionEditorCalls;
