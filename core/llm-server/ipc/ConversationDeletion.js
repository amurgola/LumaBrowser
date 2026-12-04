const { performance } = require('perf_hooks');
const ChatModeRegistry = require('../chat/ChatModeRegistry');
const ConversationArtifactPurge = require('../chat/ConversationArtifactPurge');
const LlmTrace = require('../chat/LlmTrace');
const ToolResultSpill = require('../chat/ToolResultSpill');

class ConversationDeletion {
  static SLICE_BUDGET_MS = 15;
  static FIRST_SLICE_SIZE = 4;
  static MAX_SLICE_SIZE = 100;

  constructor({
    llmServerService, deps, schedTasks, triggers, workspaceFiles,
    modeRegistry = ChatModeRegistry.shared, spill = ToolResultSpill, trace = LlmTrace,
    now = () => performance.now(), yieldTurn = () => new Promise((resolve) => setImmediate(resolve)),
  }) {
    this._svc = llmServerService;
    this._deps = deps;
    this._schedTasks = schedTasks;
    this._triggers = triggers;
    this._workspace = workspaceFiles;
    this._modes = modeRegistry;
    this._spill = spill;
    this._trace = trace;
    this._now = now;
    this._yieldTurn = yieldTurn;
  }

  async delete(id) {
    const { deleted } = await this.deleteMany([id]);
    return { success: deleted.length > 0 };
  }

  async deleteMany(ids) {
    const pending = ConversationDeletion._uniqueIds(ids);
    const batch = { pinnedRootIds: this._pinnedRootIds(), deleted: [], failed: [], files: [] };
    let size = ConversationDeletion.FIRST_SLICE_SIZE;
    while (pending.length) {
      const started = this._now();
      this._deleteSlice(pending.splice(0, size), batch);
      size = ConversationDeletion._nextSliceSize(size, this._now() - started);
      if (pending.length) await this._yieldTurn();
    }
    this._removeFiles(batch.files);
    return { deleted: batch.deleted, failed: batch.failed };
  }

  _deleteSlice(ids, batch) {
    const targets = ids.map((id) => this._describe(id));
    this._schedTasks.deleteOwnedBy(ids);
    this._triggers.deleteOwnedBy(ids);
    const removedArtifactIds = this._purgeArtifacts(ids, batch.pinnedRootIds);
    targets.forEach((target) => this._notifyMode(target));
    this._deleteRows(ids, batch);
    batch.files.push({ targets, removedArtifactIds });
  }

  _describe(id) {
    let meta = null;
    try { meta = this._svc.chatStore.getMeta(id); } catch (_) {}
    return { id, meta, workspaceRoot: this._workspaceRoot(id) };
  }

  _purgeArtifacts(ids, pinnedRootIds) {
    try {
      return new ConversationArtifactPurge({
        conversationIds: ids,
        artifactStore: this._deps.artifactStore(),
        artifactDataStore: this._deps.get('artifactDataStore'),
        artifactTaskStore: this._deps.get('artifactTaskStore'),
        pinnedRootIds,
      }).execute().removedIds;
    } catch (_) {
      return [];
    }
  }

  _pinnedRootIds() {
    try {
      const dashboard = this._deps.get('dashboardService');
      return dashboard ? dashboard.getLayout().map((item) => item.rootId) : [];
    } catch (_) {
      return [];
    }
  }

  _notifyMode({ meta }) {
    if (!meta) return;
    try { this._modes.notifyConversationDeleted(meta); } catch (_) {}
  }

  _deleteRows(ids, batch) {
    try {
      batch.deleted.push(...this._svc.chatStore.deleteConversations(ids));
    } catch (_) {
      batch.failed.push(...ids);
    }
  }

  _removeFiles(slices) {
    const artifactStore = this._deps.artifactStore();
    for (const { targets, removedArtifactIds } of slices) {
      for (const { id, workspaceRoot } of targets) {
        ConversationDeletion._settle(() => this._spill.deleteFor(id, { workspaceRoot }));
        ConversationDeletion._settle(() => this._trace.deleteFor(id));
      }
      if (artifactStore && removedArtifactIds.length) ConversationDeletion._settle(() => artifactStore.removeFiles(removedArtifactIds));
    }
  }

  _workspaceRoot(id) {
    try {
      const info = this._workspace.resolveRoot(id);
      return info ? info.root : null;
    } catch (_) {
      return null;
    }
  }

  static _nextSliceSize(size, elapsedMs) {
    const { SLICE_BUDGET_MS, MAX_SLICE_SIZE } = ConversationDeletion;
    if (!(elapsedMs > 0)) return Math.min(size * 2, MAX_SLICE_SIZE);
    return Math.max(1, Math.min(MAX_SLICE_SIZE, Math.floor(size * SLICE_BUDGET_MS / elapsedMs)));
  }

  static _uniqueIds(ids) {
    return [...new Set((Array.isArray(ids) ? ids : []).filter((id) => typeof id === 'string' && id))];
  }

  static _settle(step) {
    try { Promise.resolve(step()).catch(() => {}); } catch (_) {}
  }
}

module.exports = ConversationDeletion;
