class MirrorScroll {
  static QUIET_MS = 600;
  static SETTLE_MS = 150;
  static REPORT_MS = 80;
  static LISTEN = { capture: true, passive: true };

  constructor({ view, position, send, now }) {
    this._view = view;
    this._position = position;
    this._send = send;
    this._now = now;
    this._guestScrolledAt = -Infinity;
    this._followedAt = -Infinity;
    this._moved = new Set();
    this._timer = null;
  }

  start() {
    this._view.document.addEventListener('scroll', (event) => this._onScroll(event), MirrorScroll.LISTEN);
  }

  follow(spot) {
    if (this._now() - this._guestScrolledAt < MirrorScroll.QUIET_MS) return false;
    this._followedAt = this._now();
    this._position.scrollTo(spot);
    return true;
  }

  _onScroll(event) {
    if (this._now() - this._followedAt < MirrorScroll.SETTLE_MS) return;
    this._guestScrolledAt = this._now();
    this._moved.add(event.target);
    if (!this._timer) this._timer = this._view.setTimeout(() => this._report(), MirrorScroll.REPORT_MS);
  }

  _report() {
    this._timer = null;
    for (const target of this._moved) {
      const spot = this._position.scrollSpotOf(target);
      if (spot) this._send({ t: 'el', k: 'scroll', s: spot });
    }
    this._moved.clear();
  }
}

if (typeof module !== 'undefined') module.exports = MirrorScroll;
