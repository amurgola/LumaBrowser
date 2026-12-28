class MirrorFrame {
  static CHANNEL = 'luma-mirror';
  static RESCROLL_MS = 600;

  constructor({ view, dom, scroll, input, send }) {
    this._view = view;
    this._dom = dom;
    this._scroll = scroll;
    this._input = input;
    this._send = send;
  }

  start() {
    this._view.addEventListener('message', (event) => this._onMessage(event));
    this._scroll.start();
    this._input.start();
    this._send({ t: 'ready' });
  }

  _onMessage(event) {
    const data = event.data;
    if (event.source !== this._view.parent || !data || data.luma !== MirrorFrame.CHANNEL) return;
    if (data.k === 'snap') this._reset(data.d);
    else if (data.k === 'ops') this._apply(data.d);
    else if (data.k === 'mode') this._input.setInteractive(data.interact);
  }

  _reset(snapshot) {
    this._dom.reset(snapshot);
    if (snapshot.sc) this._view.setTimeout(() => this._scroll.follow(snapshot.sc), MirrorFrame.RESCROLL_MS);
  }

  _apply(ops) {
    this._dom.apply(ops);
    for (const op of ops) {
      if (op.k === 'scroll') this._scroll.follow(op.s);
      else if (op.k === 'focus') this._input.showFocus(op.i);
    }
  }
}

if (typeof module !== 'undefined') module.exports = MirrorFrame;
