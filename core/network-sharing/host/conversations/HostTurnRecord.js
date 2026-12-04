const ChatModelRef = require('../../../llm-server/chat/router/ChatModelRef');
const TurnConversation = require('../../../llm-server/chat/router/TurnConversation');
const TurnStream = require('../../../llm-server/chat/router/TurnStream');
const StoredHistory = require('../../../llm-server/chat/router/StoredHistory');
const AttachmentArtifacts = require('../../../llm-server/chat/router/AttachmentArtifacts');
const ConversationVisibility = require('./ConversationVisibility');

class HostTurnRecord {
  static AGENT_CHAT_MODE = 'agent-chat';
  static REGENERATE_GONE = 'Message to regenerate was not found.';
  static EMPTY_HISTORY = 'Nothing to answer in this conversation yet.';

  constructor({ chatStore, getAgentDeps = () => null }) {
    this._store = chatStore;
    this._getAgentDeps = getAgentDeps;
    this._conversation = new TurnConversation({ chatStore, llmServerService: null });
  }

  get chatStore() {
    return this._store;
  }

  peek(conversationId) {
    if (!conversationId) return { conversation: null, agentId: null };
    const conversation = this._store.getConversation(conversationId);
    if (!ConversationVisibility.isVisible(conversation)) return HostTurnRecord._refused(404, ConversationVisibility.NOT_FOUND);
    if (!ConversationVisibility.canContinue(conversation)) return HostTurnRecord._refused(409, ConversationVisibility.CONTINUE_ON_HOST);
    return { conversation, agentId: this._agentIdOf(conversation) };
  }

  open(turn) {
    const opened = this._conversation.open({ ...turn, messages: [] });
    if (opened.error) return HostTurnRecord._refused(404, opened.error);
    const conversationId = opened.convId;
    const refusal = this.peek(conversationId).refusal;
    if (refusal) return { refusal };
    const user = this._persistUserSide(conversationId, turn);
    const assistant = this._addPlaceholder(conversationId, turn);
    if (!assistant) return HostTurnRecord._refused(404, HostTurnRecord.REGENERATE_GONE);
    const messages = StoredHistory.messages(this._store, conversationId);
    if (!messages.length) return HostTurnRecord._refused(400, HostTurnRecord.EMPTY_HISTORY);
    return { record: this._record(conversationId, user, assistant, messages) };
  }

  _persistUserSide(conversationId, turn) {
    const c = this._conversation;
    c.syncTools(conversationId, !!turn.agentMode);
    c.rememberMediaModels(conversationId, turn.mediaModels);
    c.pinModel(conversationId, turn.modelRef);
    const row = c.addUserMessage(conversationId, turn.userMessage, turn.modelRef, !!turn.regenerateMessageId, turn.editMessageId || null);
    const artifacts = new AttachmentArtifacts({ chatStore: this._store, getAgentDeps: this._getAgentDeps }).persist(turn.images || [], conversationId, row);
    return { row, artifacts };
  }

  _addPlaceholder(conversationId, turn) {
    let variant = { group: null, createdAt: null, parentId: undefined };
    if (turn.regenerateMessageId) {
      const v = this._store.startVariant(turn.regenerateMessageId);
      if (!v) return null;
      variant = { group: v.group, createdAt: v.createdAt, parentId: v.parentId };
    }
    return this._store.addMessage({
      conversationId,
      role: 'assistant',
      content: '',
      reasoning: '',
      modelRef: turn.modelRef,
      provider: ChatModelRef.providerTag(turn.modelRef),
      variantGroup: variant.group,
      variantActive: 1,
      createdAt: variant.createdAt,
      parentId: variant.parentId,
    });
  }

  _record(conversationId, user, assistant, messages) {
    const meta = this._store.getMeta(conversationId);
    const data = (meta && meta.data) || {};
    const stream = new TurnStream({
      chatStore: this._store,
      send: () => {},
      conversationId,
      assistantMessageId: assistant.id,
      contextWindow: null,
      onSettled: () => {},
      react: () => {},
    });
    return {
      conversationId,
      userMessageId: user.row ? user.row.id : null,
      userArtifacts: user.artifacts,
      assistantMessageId: assistant.id,
      messages,
      priorArtifacts: this._priorArtifacts(conversationId, assistant.id),
      plan: data.plan && typeof data.plan === 'object' ? data.plan : null,
      mediaModels: data.mediaModels && typeof data.mediaModels === 'object' ? data.mediaModels : null,
      hooks: stream.hooks,
      fail: (err) => stream.fail(err),
      abort: () => stream.abort(null),
    };
  }

  _priorArtifacts(conversationId, exceptMessageId) {
    const out = [];
    for (const message of this._store.listActiveMessages(conversationId)) {
      const artifacts = message.id !== exceptMessageId && message.toolCalls && message.toolCalls.artifacts;
      if (!Array.isArray(artifacts)) continue;
      for (const a of artifacts) out.push({ id: a.id, title: a.title, type: a.type, rootId: a.rootId, version: a.version });
    }
    return out;
  }

  _agentIdOf(conversation) {
    if (conversation.mode !== HostTurnRecord.AGENT_CHAT_MODE) return null;
    const meta = this._store.getMeta(conversation.id);
    const agentId = meta && meta.data && meta.data.agentId;
    return agentId ? String(agentId) : null;
  }

  static _refused(status, message) {
    return { refusal: { status, message } };
  }
}

module.exports = HostTurnRecord;
