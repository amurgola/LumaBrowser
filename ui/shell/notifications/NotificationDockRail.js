export default class NotificationDockRail {
  static TICK_MS = 240;

  static ATTENTION_CLASSES = { failure: 'is-failure', warning: 'is-warning' };

  constructor(doc = document) {
    this._doc = doc;
    this.button = doc.getElementById('notifDockBtn');
    this._count = doc.getElementById('notifDockCount');
    this._note = doc.getElementById('notifDockNote');
    this._live = doc.getElementById('notifDockLive');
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
    const previous = this._count.textContent;
    this._count.textContent = open ? '' : summary.countText;
    this._note.textContent = open ? '' : summary.note;
    this._applyState(summary, open);
    this.button.setAttribute('aria-label', NotificationDockRail.label(summary));
    if (announce && summary.count) {
      this._live.textContent = NotificationDockRail.label(summary);
      if (summary.countText !== previous) this._tick();
    }
  }

  say(text) {
    if (this._live) this._live.textContent = text;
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

  _applyState(summary, open) {
    const list = this.button.classList;
    list.toggle('is-open', open);
    list.toggle('has-unseen', !open && summary.count > 0);
    for (const [attention, className] of Object.entries(NotificationDockRail.ATTENTION_CLASSES)) {
      list.toggle(className, !open && summary.attention === attention);
    }
    this.button.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  _tick() {
    this._count.classList.remove('is-ticking');
    void this._count.offsetWidth;
    this._count.classList.add('is-ticking');
    clearTimeout(this._tickTimer);
    this._tickTimer = setTimeout(() => this._count.classList.remove('is-ticking'), NotificationDockRail.TICK_MS);
  }
}
