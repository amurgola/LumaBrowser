import BoundElement from '../app/BoundElement.js';

export default class NotificationDockRail {
  static TICK_MS = 240;

  static ATTENTION_CLASSES = { failure: 'is-failure', warning: 'is-warning' };

  constructor(doc = document) {
    this._doc = doc;
    this.button = doc.getElementById('notifDockBtn');
    this._look = new BoundElement('notifDockBtn', { doc });
    this._live = new BoundElement('notifDockLive', { doc });
    this._countText = '';
    this._tickTimer = null;
  }

  get present() {
    return !!this.button;
  }

  install({ onToggle, onKey }) {
    if (!this.present) return;
    this.button.addEventListener('click', () => onToggle());
    this.button.addEventListener('keydown', (e) => onKey(e));
  }

  update(summary, { open = false, announce = false } = {}) {
    if (!this.present) return;
    const previous = this._countText;
    this._countText = open ? '' : summary.countText;
    this._look.set({
      countText: this._countText,
      note: open ? '' : summary.note,
      looks: NotificationDockRail.looks(summary, open),
      label: NotificationDockRail.label(summary),
      open,
      ticking: false,
    });
    if (announce && summary.count) {
      this.say(NotificationDockRail.label(summary));
      if (summary.countText !== previous) this._tick();
    }
  }

  say(text) {
    this._live.set({ said: text });
  }

  bounds() {
    return this.present ? this.button.getBoundingClientRect() : null;
  }

  railHeight() {
    const rail = this._doc.getElementById('notifDock');
    return rail ? Math.round(rail.getBoundingClientRect().height) : 0;
  }

  static label(summary) {
    return ['Notifications', summary.countText, summary.note].filter(Boolean).join(', ');
  }

  static looks(summary, open) {
    const classes = [];
    if (open) classes.push('is-open');
    if (!open && summary.count > 0) classes.push('has-unseen');
    const attention = NotificationDockRail.ATTENTION_CLASSES[summary.attention];
    if (!open && attention) classes.push(attention);
    return classes.join(' ');
  }

  _tick() {
    this._look.set({ ticking: false });
    void this.button.offsetWidth;
    this._look.set({ ticking: true });
    clearTimeout(this._tickTimer);
    this._tickTimer = setTimeout(() => this._look.set({ ticking: false }), NotificationDockRail.TICK_MS);
  }
}
