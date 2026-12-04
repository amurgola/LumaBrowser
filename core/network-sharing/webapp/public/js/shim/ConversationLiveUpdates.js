export default class ConversationLiveUpdates {
  static OPEN_EVENT = 'luma-open-conversation';

  constructor({ calls, ownership, runner, win }) {
    this._calls = calls;
    this._ownership = ownership;
    this._runner = runner;
    this._win = win;
    this._listeners = new Set();
    this._close = null;
    this._opening = null;
  }

  subscribe(cb) {
    this._listeners.add(cb);
    this.ensure();
    return () => this._listeners.delete(cb);
  }

  ensure() {
    if (this._close || this._opening) return this._opening || Promise.resolve();
    this._opening = this._ownership.hostEnabled().then((enabled) => {
      this._opening = null;
      if (enabled && !this._close) this._close = this._calls.watch({ onChange: (change) => this.onChange(change) });
    });
    return this._opening;
  }

  stop() {
    if (this._close) this._close();
    this._close = null;
  }

  async onChange(change) {
    for (const cb of [...this._listeners]) {
      try { cb(change); } catch (_) {}
    }
    await this._redrawOnScreen(change);
  }

  async _redrawOnScreen(change) {
    const id = this._onScreen();
    if (!id || !(change.conversationIds || []).includes(id) || this._runner.isBusy(id)) return;
    if (await this._ownership.isLocal(id)) return;
    const reply = await this._calls.invoke('get', id).catch(() => null);
    if (!reply || !reply.success || !reply.conversation) return;
    this._win.dispatchEvent(new this._win.CustomEvent(ConversationLiveUpdates.OPEN_EVENT, { detail: { conversationId: id } }));
  }

  _onScreen() {
    const chat = this._win.LumaChatMode;
    try {
      return chat && typeof chat.activeConversationId === 'function' ? chat.activeConversationId() : null;
    } catch (_) {
      return null;
    }
  }
}
