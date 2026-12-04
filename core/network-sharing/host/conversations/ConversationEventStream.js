const CredentialSseStream = require('../events/CredentialSseStream');
const ConversationChangeRelay = require('../../../llm-server/ipc/ConversationChangeRelay');

class ConversationEventStream extends CredentialSseStream {
  static FLAG = 'shareConversations';
  static CHANGES_EVENT = 'conversations';
  static TURN_EVENT = 'turn';
  static REFUSED = 'Conversations are not shared with this client.';

  constructor(service, backend, turns, timers = {}) {
    super(service, timers);
    this._backend = backend;
    this._turns = turns;
  }

  _flag() {
    return ConversationEventStream.FLAG;
  }

  _refusal() {
    return ConversationEventStream.REFUSED;
  }

  _replay() {
    for (const turn of this._turns.running()) this._sendTurn({ op: 'started', ...turn });
  }

  _follow() {
    const stopTurns = this._turns.subscribe((event) => this._sendTurn(event));
    const relay = new ConversationChangeRelay({ send: (payload) => this._sendChanges(payload) });
    const stopStore = relay.watch(this._backend.chatStore());
    return () => {
      stopTurns();
      stopStore();
    };
  }

  _sendTurn({ op, conversationId, assistantMessageId }) {
    if (!this._backend.isVisible(conversationId)) return;
    this._sendGated(() => this._channel.event(ConversationEventStream.TURN_EVENT, { op, conversationId, assistantMessageId }));
  }

  _sendChanges({ conversationIds, listChanged }) {
    const shown = (conversationIds || []).filter((id) => !this._backend.isHidden(id));
    if (!shown.length) return;
    this._sendGated(() => this._channel.event(ConversationEventStream.CHANGES_EVENT, { conversationIds: shown, listChanged: listChanged !== false }));
  }
}

module.exports = ConversationEventStream;
