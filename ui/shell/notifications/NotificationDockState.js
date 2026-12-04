export default class NotificationDockState {
  static MAX_ENTRIES = 50;

  constructor({ now = () => new Date() } = {}) {
    this.entries = [];
    this.expanded = false;
    this._now = now;
    this._nextId = 0;
  }

  add(message, type = 'info', opts = {}) {
    this._nextId += 1;
    const action = NotificationDockState._action(opts);
    const key = opts && opts.key != null ? String(opts.key) : null;
    const entry = { id: String(this._nextId), key, message: String(message == null ? '' : message), kind: NotificationDockState.kindOf(type, action), time: this._now(), action, seen: false };
    if (key !== null) this.entries = this.entries.filter((earlier) => earlier.key !== key);
    this.entries.unshift(entry);
    if (this.entries.length > NotificationDockState.MAX_ENTRIES) this.entries.length = NotificationDockState.MAX_ENTRIES;
    return entry;
  }

  expand() {
    this.expanded = true;
  }

  minimise() {
    this.expanded = false;
    for (const entry of this.entries) entry.seen = true;
  }

  clear() {
    this.entries = [];
  }

  takeAction(entryId) {
    const entry = this.entries.find((e) => e.id === entryId && e.action);
    if (!entry) return null;
    const { run } = entry.action;
    entry.action = null;
    return run;
  }

  unseen() {
    return this.entries.filter((entry) => !entry.seen);
  }

  summary() {
    const unseen = this.unseen();
    const urgent = unseen.filter((entry) => entry.kind !== 'plain');
    const attention = urgent.some((entry) => entry.kind === 'failure') ? 'failure' : (urgent.length ? 'warning' : null);
    return {
      count: unseen.length,
      countText: unseen.length ? `${unseen.length} new` : '',
      note: urgent.length ? `${urgent.length} ${urgent.length === 1 ? 'needs' : 'need'} attention` : '',
      attention,
    };
  }

  static kindOf(type, action) {
    if (type === 'error') return 'failure';
    if (type === 'warning' || type === 'warn' || action) return 'warning';
    return 'plain';
  }

  static _action(opts) {
    const action = opts && opts.action;
    if (!action || typeof action.run !== 'function') return null;
    return { label: String(action.label || 'Open'), run: action.run };
  }
}
