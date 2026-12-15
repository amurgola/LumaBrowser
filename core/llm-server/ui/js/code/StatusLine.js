export default class StatusLine {
  static CLEAR_MS = 2600;

  constructor(layout) {
    this._layout = layout;
  }

  show(message, kind) {
    if (!this._layout) return;
    this._layout.set({ statusText: message || '', statusKind: kind || '' });
    if (!message || kind === 'error') return;
    setTimeout(() => { if (this._layout.state.statusText === message) this.show(''); }, StatusLine.CLEAR_MS);
  }
}
