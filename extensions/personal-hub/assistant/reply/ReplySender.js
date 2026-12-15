const ReplyChannel = require('../models/ReplyChannel');

class ReplySender {
  static WORKSTREAM = 'E';
  static CONTRACT = ['channels', 'canReach', 'send'];
  static NO_ROUTE = 'No route of this channel reaches this person.';

  constructor({ adapters = [] } = {}) {
    this._adapters = adapters;
  }

  channels() {
    return ReplyChannel.ALL.filter((channel) => this._adapters.some((adapter) => adapter.channel === channel));
  }

  canReach({ contactId, channel, item = null }) {
    return !!this._routeFor({ contactId, channel, item });
  }

  async send({ contactId, channel, text, item = null }) {
    const adapter = this._routeFor({ contactId, channel, item });
    if (!adapter) return ReplySender._failed(ReplySender.NO_ROUTE);
    try {
      const outcome = await adapter.send({ contactId, text, item });
      return ReplySender._outcome(outcome);
    } catch (error) {
      return ReplySender._failed((error && error.message) || String(error));
    }
  }

  _routeFor(target) {
    return this._adapters.filter((adapter) => adapter.channel === target.channel).find((adapter) => {
      try { return adapter.canReach({ contactId: target.contactId, item: target.item }) === true; } catch (_) { return false; }
    }) || null;
  }

  static _outcome(outcome) {
    const ok = !!(outcome && outcome.ok === true);
    const error = ok ? '' : String((outcome && outcome.error) || 'The channel did not confirm the message.');
    return { ok, error, threadId: (outcome && outcome.threadId) || null };
  }

  static _failed(error) {
    return { ok: false, error, threadId: null };
  }
}

module.exports = ReplySender;
