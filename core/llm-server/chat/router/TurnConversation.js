const ChatModelRef = require('./ChatModelRef');
const ConversationMediaModels = require('./ConversationMediaModels');
const ConversationTitle = require('./ConversationTitle');
const DocsSourceGrant = require('./DocsSourceGrant');

class TurnConversation {
  constructor({ chatStore, llmServerService }) {
    this._store = chatStore;
    this._service = llmServerService;
  }

  open({ conversationId, regenerateMessageId, editMessageId, userMessage, messages, modelRef, agentMode, disabledTools, choicesEnabled, background }) {
    let convId = conversationId;
    if (regenerateMessageId) {
      const target = this._store.getMessage(regenerateMessageId);
      if (!target) return { error: 'Message to regenerate was not found.' };
      if (target.conversationId) convId = target.conversationId;
    } else if (editMessageId) {
      const target = this._store.getMessage(editMessageId);
      if (!target || target.role !== 'user') return { error: 'Message to edit was not found.' };
      if (target.conversationId) convId = target.conversationId;
    }
    if (!convId) return { convId: this._create({ userMessage, messages, modelRef, agentMode, disabledTools, choicesEnabled, background }) };
    if (!this._store.getConversation(convId)) return { error: `Conversation ${convId} not found` };
    return { convId };
  }

  syncTools(convId, agentMode) {
    try { this._store.setConversationTools(convId, agentMode); } catch (_) {}
  }

  rememberDocsSource(convId, on) {
    if (typeof on !== 'boolean' || !convId) return;
    try {
      const meta = this._store.getMeta(convId);
      const data = (meta && meta.data) || {};
      const current = Array.isArray(data.docsSources) ? data.docsSources : [];
      const next = on ? [DocsSourceGrant.SOURCE_ID] : [];
      if (current.join('\n') === next.join('\n')) return;
      this._store.setMeta(convId, { data: { ...data, docsSources: next } });
    } catch (_) {}
  }

  rememberMemory(convId, on) {
    if (typeof on !== 'boolean' || !convId) return;
    try {
      const meta = this._store.getMeta(convId);
      const data = (meta && meta.data) || {};
      if ((data.memory === true) === on) return;
      this._store.setMeta(convId, { data: { ...data, memory: on } });
    } catch (_) {}
  }

  memoryOf(convId) {
    try {
      const meta = convId ? this._store.getMeta(convId) : null;
      return !!(meta && meta.data && meta.data.memory === true);
    } catch (_) {
      return false;
    }
  }

  rememberMediaModels(convId, picks) {
    if (!picks || typeof picks !== 'object' || !convId) return;
    try { new ConversationMediaModels(this._store, convId).save(picks); } catch (_) {}
  }

  resolveChoices(convId, choicesEnabled) {
    try {
      if (typeof choicesEnabled === 'boolean') {
        this._store.setConversationChoices(convId, choicesEnabled);
        return choicesEnabled;
      }
      const conv = this._store.getConversation(convId);
      return !!(conv && conv.choicesEnabled);
    } catch (_) {
      return typeof choicesEnabled === 'boolean' ? choicesEnabled : false;
    }
  }

  addUserMessage(convId, userMessage, modelRef, regenerating, editMessageId, notice = null) {
    if (regenerating || userMessage == null || String(userMessage).length === 0) return null;
    const row = {
      conversationId: convId,
      role: 'user',
      content: String(userMessage),
      modelRef,
      provider: (notice && notice.provider) || this._providerTag(modelRef),
    };
    if (notice && notice.toolCalls) row.toolCalls = notice.toolCalls;
    const v = editMessageId ? this._store.startVariant(editMessageId) : null;
    if (v) Object.assign(row, { variantGroup: v.group, createdAt: v.createdAt, parentId: v.parentId });
    return this._store.addMessage(row);
  }

  rememberModel(convId, modelRef) {
    this._store.setConversationModel(convId, modelRef, this._providerTag(modelRef));
    if (this._service && this._service.setLastModelRef) this._service.setLastModelRef(modelRef);
  }

  pinModel(convId, modelRef) {
    try { this._store.setConversationModel(convId, modelRef, this._providerTag(modelRef)); } catch (_) {}
  }

  _create({ userMessage, messages, modelRef, agentMode, disabledTools, choicesEnabled, background }) {
    const conv = this._store.createConversation({
      title: ConversationTitle.fromText(userMessage || ConversationTitle.firstUserText(messages)),
      modelRef,
      provider: this._providerTag(modelRef),
      toolsEnabled: agentMode,
      disabledTools: Array.isArray(disabledTools) ? disabledTools : null,
      choicesEnabled: typeof choicesEnabled === 'boolean' ? choicesEnabled : null,
      background: background === true,
    });
    return conv.id;
  }

  _providerTag(modelRef) {
    const settings = this._service && this._service.modelSettings;
    const base = settings ? settings.baseRef(modelRef) : modelRef;
    return ChatModelRef.providerTag(base || modelRef);
  }
}

module.exports = TurnConversation;
