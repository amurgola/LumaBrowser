export default class ReactionHold {
  static HOLD_MAX_MS = 15 * 60 * 1000;
  static POLL_MS = 2000;
  static HELD_CLASS = 'cm-reaction-held';

  constructor(ctx) {
    this._ctx = ctx;
    this._expiry = new Map();
    this._polling = new Set();
  }

  afterTurn(conversationId) {
    if (conversationId && conversationId === this._ctx.state.activeId && this._wanted()) this._hold(conversationId);
  }

  release(conversationId) {
    const { state } = this._ctx;
    if (!conversationId || !state.heldConversations.has(conversationId)) return;
    state.heldConversations.delete(conversationId);
    clearTimeout(this._expiry.get(conversationId));
    this._expiry.delete(conversationId);
    this.paint();
    this._ctx.pending.sendNext();
  }

  async onOpen(conversationId) {
    this.paint();
    if (!conversationId || !this._wanted()) return;
    if (this._ctx.state.heldConversations.has(conversationId) || await this._serverReacting(conversationId)) {
      this._hold(conversationId);
      this._poll(conversationId);
    }
  }

  paint() {
    const { state, root, composer, pending } = this._ctx;
    const held = !state.streaming && state.busy();
    if (root) root.classList.toggle(ReactionHold.HELD_CLASS, held);
    composer.refreshSendState();
    composer.refreshPlaceholder();
    pending.paint();
  }

  _wanted() {
    const def = this._ctx.state.activeModeDef;
    return !!(def && def.holdUntilReaction);
  }

  _hold(conversationId) {
    const { state } = this._ctx;
    if (!state.heldConversations.has(conversationId)) {
      state.heldConversations.add(conversationId);
      this._expiry.set(conversationId, setTimeout(() => this.release(conversationId), ReactionHold.HOLD_MAX_MS));
    }
    this.paint();
  }

  _poll(conversationId) {
    if (this._polling.has(conversationId)) return;
    this._polling.add(conversationId);
    const tick = async () => {
      if (!this._ctx.state.heldConversations.has(conversationId)) { this._polling.delete(conversationId); return; }
      if (await this._serverReacting(conversationId)) { setTimeout(tick, ReactionHold.POLL_MS); return; }
      this._polling.delete(conversationId);
      this.release(conversationId);
    };
    setTimeout(tick, ReactionHold.POLL_MS);
  }

  async _serverReacting(conversationId) {
    const conv = this._ctx.api && this._ctx.api.conv;
    if (!conv || typeof conv.reacting !== 'function') return false;
    try {
      const r = await conv.reacting(conversationId);
      return !!(r && r.reacting);
    } catch (_) {
      return false;
    }
  }
}
