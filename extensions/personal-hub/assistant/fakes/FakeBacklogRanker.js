const ScriptedFake = require('./ScriptedFake');
const BacklogEntry = require('../models/BacklogEntry');

class FakeBacklogRanker extends ScriptedFake {
  constructor({ tasks = null, ...options } = {}) {
    super(options);
    this._tasks = tasks;
    this.tasks = [];
  }

  async rank(options = {}) {
    const ranked = await this._call('rank', [options], () => this._byDueDate());
    return BacklogEntry.fromList(ranked);
  }

  async suggestNext({ excludeTaskIds = [], at = null } = {}) {
    return this._call('suggestNext', [{ excludeTaskIds, at }], async () => {
      const ranked = await this.rank({ at });
      return ranked.find((entry) => !excludeTaskIds.includes(entry.taskId)) || null;
    });
  }

  _byDueDate() {
    const open = this._tasks ? this._tasks.listActive() : this.tasks;
    return [...open]
      .sort((a, b) => String(a.dueAt || '9999').localeCompare(String(b.dueAt || '9999')) || String(a.createdAt || '').localeCompare(String(b.createdAt || '')))
      .map((task, rank) => ({ taskId: task.id, rank, score: open.length - rank, contextId: task.contextId || null, reason: task.dueAt ? `Due ${task.dueAt.slice(0, 10)}` : 'Oldest open task' }));
  }
}

module.exports = FakeBacklogRanker;
