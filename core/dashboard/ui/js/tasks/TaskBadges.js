export default class TaskBadges {
  constructor(api, cards) {
    this._api = api;
    this._cards = cards;
  }

  async refresh() {
    this._cards.setScheduled(await this._scheduledRootIds());
  }

  async _scheduledRootIds() {
    let tasks = [];
    try {
      const r = await this._api.tasks.list();
      if (r && r.success) tasks = r.tasks || [];
    } catch (_) {}
    return new Set(tasks.filter((t) => t.enabled).map((t) => t.rootId));
  }
}
