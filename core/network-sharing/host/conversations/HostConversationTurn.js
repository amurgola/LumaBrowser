const ChatCompletionTurn = require('../llm/ChatCompletionTurn');
const ChatCompletionStream = require('../llm/ChatCompletionStream');
const WebChatTurnFlags = require('../llm/WebChatTurnFlags');
const ChatTurnInputs = require('../llm/ChatTurnInputs');
const HostTurnRecord = require('./HostTurnRecord');

class HostConversationTurn extends ChatCompletionTurn {
  static FLAG = 'shareConversations';
  static BODY_FLAG = 'luma_host_conversation';
  static USER_MESSAGE = 'luma_user_message';
  static REGENERATE = 'luma_regenerate_message_id';
  static EDIT = 'luma_edit_message_id';
  static NOT_SHARED = 'Conversations are not shared with this client.';
  static UNAVAILABLE = 'Conversations are not available on this host.';
  static META_EVENT = 'meta';

  static wanted(body) {
    return !!(body && body[HostConversationTurn.BODY_FLAG] === true);
  }

  async _validate() {
    const access = this._accessRefusal();
    if (access) return access;
    const peeked = this._recorder.peek(WebChatTurnFlags.of(this._body).clientConversationId);
    if (peeked.refusal) return HostConversationTurn._refusalOf(peeked.refusal);
    this._adoptHostChoices(peeked);
    const refusal = await super._validate();
    if (refusal) return refusal;
    return this._openRecord();
  }

  _accessRefusal() {
    if (this._service.getShareFlags(this._req.sharingToken)[HostConversationTurn.FLAG] !== true) return HostConversationTurn._refusal(403, HostConversationTurn.NOT_SHARED);
    const backend = this._service.getConversationBackend();
    const store = backend && backend.chatStore();
    if (!store) return HostConversationTurn._refusal(503, HostConversationTurn.UNAVAILABLE);
    this._recorder = new HostTurnRecord({ chatStore: store, getAgentDeps: () => this._agentDeps(backend) });
    return null;
  }

  _adoptHostChoices(peeked) {
    if (peeked.agentId) this._body.agentId = peeked.agentId;
    else delete this._body.agentId;
    this._body.stream = true;
  }

  _openRecord() {
    const b = this._body;
    const opened = this._recorder.open({
      conversationId: this._webChat.clientConversationId,
      userMessage: typeof b[HostConversationTurn.USER_MESSAGE] === 'string' ? b[HostConversationTurn.USER_MESSAGE] : null,
      regenerateMessageId: HostConversationTurn._id(b[HostConversationTurn.REGENERATE]),
      editMessageId: HostConversationTurn._id(b[HostConversationTurn.EDIT]),
      modelRef: this._model,
      agentMode: this._wantAgent,
      images: ChatTurnInputs.images(b.attachments),
      mediaModels: b[WebChatTurnFlags.MEDIA_MODELS],
    });
    if (opened.refusal) return HostConversationTurn._refusalOf(opened.refusal);
    this._record = opened.record;
    this._body.messages = this._record.messages;
    this._priorArtifacts = this._record.priorArtifacts;
    this._webChat = { ...this._webChat, isWebChat: true, clientConversationId: this._record.conversationId, plan: this._record.plan };
    return null;
  }

  _open() {
    const credential = this._req.sharingToken;
    this._broadcast = this._service.conversationTurns.begin({
      conversationId: this._record.conversationId,
      assistantMessageId: this._record.assistantMessageId,
      owner: (credential && credential.id) || null,
    });
    this._stream = new ChatCompletionStream(this._broadcast.writer(), { model: this._model, wantStream: true });
    this._content = '';
    this._broadcast.attach(this._res);
    this._stream.event(HostConversationTurn.META_EVENT, this.metaPayload());
  }

  metaPayload() {
    const r = this._record;
    return {
      conversationId: r.conversationId,
      userMessageId: r.userMessageId || undefined,
      assistantMessageId: r.assistantMessageId,
      userArtifacts: r.userArtifacts.length ? r.userArtifacts : undefined,
    };
  }

  _watchDisconnect() {}

  _agentExtras() {
    const r = this._record;
    return { hostConversation: { conversationId: r.conversationId, assistantMessageId: r.assistantMessageId, meta: this._recorder.chatStore } };
  }

  _hooks() {
    return HostConversationTurn.joinHooks(this._record.hooks, super._hooks());
  }

  _cancel(options) {
    if (this._record) this._record.abort();
    super._cancel(options);
  }

  _fail(err) {
    if (this._record) this._record.fail(err);
    super._fail(err);
  }

  _endOnce() {
    super._endOnce();
    if (this._broadcast) this._broadcast.finish();
  }

  static joinHooks(first, second) {
    const joined = {};
    for (const name of new Set([...Object.keys(first || {}), ...Object.keys(second || {})])) {
      const a = first && first[name];
      const b = second && second[name];
      joined[name] = (...args) => {
        if (typeof a === 'function') a(...args);
        if (typeof b === 'function') return b(...args);
        return undefined;
      };
    }
    return joined;
  }

  _agentDeps(backend) {
    const router = backend.chatRouter();
    return router && typeof router.getAgentDeps === 'function' ? router.getAgentDeps() : null;
  }

  static _id(raw) {
    return typeof raw === 'string' && raw.trim() ? raw.trim() : null;
  }

  static _refusalOf({ status, message }) {
    return HostConversationTurn._refusal(status, message);
  }
}

module.exports = HostConversationTurn;
