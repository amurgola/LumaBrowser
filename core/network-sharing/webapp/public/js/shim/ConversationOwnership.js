export default class ConversationOwnership {
  static LOCAL = 'local';
  static HOST = 'host';

  constructor({ store, calls }) {
    this._store = store;
    this._calls = calls;
    this._enabled = null;
  }

  hostEnabled() {
    if (!this._enabled) this._enabled = this._calls ? Promise.resolve().then(() => this._calls.enabled()).catch(() => false) : Promise.resolve(false);
    return this._enabled;
  }

  refresh() {
    this._enabled = null;
    return this.hostEnabled();
  }

  async isLocal(conversationId) {
    if (!conversationId) return false;
    try {
      return !!(await this._store.conversations.get(conversationId));
    } catch (_) {
      return false;
    }
  }

  async ownerOf(conversationId) {
    if (conversationId && await this.isLocal(conversationId)) return ConversationOwnership.LOCAL;
    return (await this.hostEnabled()) ? ConversationOwnership.HOST : ConversationOwnership.LOCAL;
  }
}
