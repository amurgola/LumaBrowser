const SourceKind = require('../models/SourceKind');
const TaskTitle = require('../TaskTitle');
const SpokenTitle = require('./SpokenTitle');

class HeldSourceCatchUp {
  static TITLE_LOOKBACK_MS = 30 * 24 * 60 * 60000;
  static TITLE_LOOKBACK_LIMIT = 1000;

  constructor({ items, debrief, reader, triage, incidents = null, tasks = null, board = null, now = () => new Date(), onError = () => {} }) {
    this._items = items;
    this._debrief = debrief;
    this._reader = reader;
    this._triage = triage;
    this._incidents = incidents;
    this._tasks = tasks;
    this._board = board;
    this._now = now;
    this._onError = onError;
  }

  async run() {
    const retitled = await this._retitleRecent();
    const read = await this._readHeld();
    return { retitled, read };
  }


  async _retitleRecent() {
    let retitled = 0;
    for (const item of this._recentPersonItems()) {
      if (await this._attempt('title an item again', () => this._retitle(item))) retitled += 1;
    }
    return retitled;
  }

  _recentPersonItems() {
    const since = new Date(this._now().getTime() - HeldSourceCatchUp.TITLE_LOOKBACK_MS).toISOString();
    return this._items.receivedSince(since, HeldSourceCatchUp.TITLE_LOOKBACK_LIMIT)
      .filter((item) => item.sourceKind === SourceKind.PERSON && !item.sourceReadAt);
  }

  async _retitle(item) {
    const title = SpokenTitle.of({ title: item.title, sender: item.senderName, conversation: item.conversation, content: item.content });
    if (!title || title === item.title) return false;
    const retitled = this._items.update(item.id, { title });
    await this._renameTask(item, retitled);
    return true;
  }

  async _renameTask(before, after) {
    if (!before.taskId || !this._tasks || !this._board) return;
    const task = this._tasks.get(before.taskId);
    const oldTitles = [String(before.title || '').trim(), TaskTitle.of(before)];
    if (!task || !oldTitles.includes(String(task.title || '').trim())) return;
    await this._board.updateTask(task.id, { title: TaskTitle.of(after) });
  }


  async _readHeld() {
    let read = 0;
    for (const item of this._heldItems()) {
      if (await this._attempt('read a held item at its source', () => this._readAndRetriage(item))) read += 1;
    }
    return read;
  }

  _heldItems() {
    const entries = [...this._debrief.listHeld(), ...this._debrief.listShownUnanswered()];
    const ids = [...new Set(entries.map((entry) => entry.itemId).filter(Boolean))];
    return ids.map((id) => this._items.get(id)).filter((item) => item && this._reader.wants(item));
  }

  async _readAndRetriage(item) {
    const read = await this._reader.read(item);
    if (!read || !read.sourceReadAt) return false;
    const incident = read.incidentId && this._incidents ? this._incidents.get(read.incidentId) : null;
    await this._triage.retriage(read.id, { newItem: read, incident });
    return true;
  }

  async _attempt(what, work) {
    try {
      return await work();
    } catch (error) {
      this._onError(error, what);
      return false;
    }
  }
}

module.exports = HeldSourceCatchUp;
