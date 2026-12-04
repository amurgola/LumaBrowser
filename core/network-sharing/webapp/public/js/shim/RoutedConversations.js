import ConversationOwnership from './ConversationOwnership.js';

export default class RoutedConversations {
  constructor({ local, host, ownership, live }) {
    this._local = local;
    this._host = host;
    this._ownership = ownership;
    this._live = live;
  }

  surface() {
    const byId = (name) => (id, ...rest) => this._route(id, (s) => s[name](id, ...rest));
    return {
      list: (opts) => this.list(opts),
      get: byId('get'),
      create: (data) => this._route(null, (s) => s.create(data)),
      rename: byId('rename'),
      delete: byId('delete'),
      pin: byId('pin'),
      archive: byId('archive'),
      messages: byId('messages'),
      addMessage: (msg) => this._route(msg && msg.conversationId, (s) => s.addMessage(msg)),
      deleteMessage: (...args) => this._deleteMessage(args),
      updateMessage: (messageId, patch) => this._route(patch && patch.conversationId, (s) => s.updateMessage(messageId, patch)),
      clearMessages: byId('clearMessages'),
      search: (q) => this.search(q),
      autotitle: byId('autotitle'),
      setTools: byId('setTools'),
      setReasoningEffort: byId('setReasoningEffort'),
      setVariant: (messageId) => this._hostFirst((s) => s.setVariant(messageId)),
      variants: (group) => this._hostFirst((s) => s.variants(group)),
      artifacts: byId('artifacts'),
      meta: {
        get: (id) => this._route(id, (s) => s.meta.get(id)),
        set: (id, patch) => this._route(id, (s) => s.meta.set(id, patch)),
      },
      onChanged: (cb) => this._live.subscribe(cb),
    };
  }

  async list(opts) {
    const [localReply, hostReply] = await Promise.all([this._local.list(opts), this._hostList((s) => s.list(opts), true)]);
    return { success: true, conversations: RoutedConversations.combined(localReply, hostReply), backgroundCount: (hostReply && hostReply.backgroundCount) || 0 };
  }

  async search(q) {
    const [localReply, hostReply] = await Promise.all([this._local.search(q), this._hostList((s) => s.search(q), false)]);
    return { success: true, conversations: RoutedConversations.combined(localReply, hostReply) };
  }

  static combined(localReply, hostReply) {
    const local = (localReply && localReply.conversations) || [];
    if (!hostReply) return local;
    return RoutedConversations.merge(local.map((c) => ({ ...c, localOnly: true })), hostReply.conversations || []);
  }

  static merge(local, host) {
    return [...host, ...local].sort((a, b) => {
      const pin = (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0);
      return pin || String(b.updatedAt || '').localeCompare(String(a.updatedAt || ''));
    });
  }

  async _hostList(run, refresh) {
    const enabled = refresh ? await this._ownership.refresh() : await this._ownership.hostEnabled();
    if (!enabled) return null;
    this._live.ensure();
    const reply = await run(this._host);
    return reply && reply.success ? reply : null;
  }

  async _route(conversationId, run) {
    const owner = await this._ownership.ownerOf(conversationId);
    return run(owner === ConversationOwnership.HOST ? this._host : this._local);
  }

  async _hostFirst(run) {
    return run((await this._ownership.hostEnabled()) ? this._host : this._local);
  }

  _deleteMessage(args) {
    if (args.length >= 2) return this._route(args[0], (s) => (s === this._local ? s.deleteMessage(args[0], args[1]) : s.deleteMessage(args[1])));
    return this._hostFirst((s) => s.deleteMessage(...args));
  }
}
