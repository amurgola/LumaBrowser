const ChatArtifacts = require('./ChatArtifacts');
const ModelArtifactDocument = require('./ModelArtifactDocument');

class ModelArtifactPublisher {
  constructor({ artifacts = () => ChatArtifacts.store() } = {}) {
    this._artifacts = artifacts;
  }

  publish({ record, chat, revises = null }) {
    const store = this._artifacts();
    if (!store || !chat || !chat.conversationId) return null;
    const artifact = this._save(store, record, chat, revises);
    if (typeof chat.onArtifact === 'function') chat.onArtifact(artifact);
    return artifact;
  }

  _save(store, record, chat, revises) {
    const fields = {
      conversationId: chat.conversationId,
      messageId: chat.assistantMessageId || null,
      title: record.title,
      content: ModelArtifactDocument.render(record),
    };
    if (ModelArtifactPublisher._isOurs(revises ? store.get(revises) : null, chat)) return store.createVersion({ ...fields, sourceId: revises });
    return store.create({ ...fields, type: 'html' });
  }

  static _isOurs(source, chat) {
    return !!source && source.type === 'html' && source.conversationId === chat.conversationId
      && String(source.content || '').includes(ModelArtifactDocument.VIEWER_PATH);
  }
}

module.exports = ModelArtifactPublisher;
