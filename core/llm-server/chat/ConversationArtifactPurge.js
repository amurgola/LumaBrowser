class ConversationArtifactPurge {
  constructor({ conversationIds, artifactStore, artifactDataStore, artifactTaskStore, pinnedRootIds } = {}) {
    this._conversationIds = (conversationIds || []).filter(Boolean);
    this._artifactStore = artifactStore;
    this._artifactDataStore = artifactDataStore || null;
    this._artifactTaskStore = artifactTaskStore || null;
    this._pinned = new Set((pinnedRootIds || []).map(String));
    this._outcome = { purged: [], kept: [], removedIds: [] };
  }

  execute() {
    if (!this._conversationIds.length || !this._artifactStore) return this._outcome;
    const doomed = [];
    for (const rootId of this._listChainRootIds()) {
      if (this._pinned.has(rootId)) this._keepChain(rootId);
      else doomed.push(rootId);
    }
    this._dropChainState(doomed);
    this._deleteChains(doomed);
    return this._outcome;
  }

  _listChainRootIds() {
    try {
      return (this._artifactStore.listChainRootIds(this._conversationIds) || []).map(String);
    } catch (_) {
      return [];
    }
  }

  _keepChain(rootId) {
    try {
      this._artifactStore.reparent(rootId, { conversationId: null, messageId: null });
      this._outcome.kept.push(rootId);
    } catch (_) {}
  }

  _dropChainState(rootIds) {
    if (!rootIds.length) return;
    ConversationArtifactPurge._attempt(() => this._artifactDataStore && this._artifactDataStore.deleteForRoots(rootIds));
    for (const rootId of rootIds) {
      ConversationArtifactPurge._attempt(() => this._artifactTaskStore && this._artifactTaskStore.deleteByRoot(rootId));
    }
  }

  _deleteChains(rootIds) {
    if (!rootIds.length) return;
    ConversationArtifactPurge._attempt(() => {
      const removedIds = this._artifactStore.deleteRoots(rootIds) || [];
      if (!removedIds.length) return;
      this._outcome.purged.push(...rootIds);
      this._outcome.removedIds.push(...removedIds);
    });
  }

  static _attempt(step) {
    try { step(); } catch (_) {}
  }
}

module.exports = ConversationArtifactPurge;
