const BackgroundTask = require('./BackgroundTask');

class BackgroundTaskDisplay {
  constructor({ tasks, getStore, announce = () => {} }) {
    this._tasks = tasks;
    this._getStore = getStore;
    this._announce = announce;
  }

  watch() {
    return this._tasks.onTaskEnded((task) => {
      try { this.show(task); } catch (err) { console.error('[llm-chat] a background task\'s artifacts were not shown:', err && err.message); }
    });
  }

  show(task) {
    if (!BackgroundTaskDisplay._worthShowing(task)) return false;
    const store = this._getStore();
    const reply = store ? BackgroundTaskDisplay._replyOf(store, task) : null;
    if (!reply) return false;
    BackgroundTaskDisplay._addTo(store, reply, task.artifacts);
    this._tasks.markShown(task.id);
    this._tell(task, reply);
    return true;
  }

  static _worthShowing(task) {
    return !!task && !task.quiet && !task.artifactsShown && task.state === BackgroundTask.DONE
      && Array.isArray(task.artifacts) && task.artifacts.length > 0;
  }

  static _replyOf(store, task) {
    const reply = store.getMessage(task.batchId);
    if (!reply || reply.role !== 'assistant' || reply.conversationId !== task.conversationId || reply.variantActive === false) return null;
    return reply;
  }

  static _addTo(store, reply, artifacts) {
    const toolCalls = reply.toolCalls || {};
    const held = Array.isArray(toolCalls.artifacts) ? toolCalls.artifacts : [];
    const known = new Set(held.map((artifact) => artifact && artifact.id));
    const added = artifacts.filter((artifact) => artifact && artifact.id && !known.has(artifact.id) && known.add(artifact.id));
    store.updateMessage(reply.id, { toolCalls: { ...toolCalls, artifacts: [...held, ...added] } });
  }

  _tell(task, reply) {
    try {
      this._announce({
        conversationId: task.conversationId,
        messageId: reply.id,
        taskId: task.id,
        artifacts: task.artifacts.map((artifact) => ({ id: artifact.id, title: artifact.title || '', type: artifact.type || '' })),
      });
    } catch (_) {}
  }
}

module.exports = BackgroundTaskDisplay;
