import ResonantView from '../../resonant/ResonantView.js';

export default class AdvancedSubtabs {
  static TITLES = { server: 'System diagnostics', data: 'Chat data', placement: 'Model placement' };

  constructor(doc = document, { onAutoArrange } = {}) {
    this._doc = doc;
    this._onAutoArrange = onAutoArrange || (() => {});
    this._view = null;
    this.current = 'placement';
  }

  wire(onWired) {
    const root = this._doc.getElementById('advancedRoot');
    if (!root || this._view) return false;
    this._view = new ResonantView({
      state: { current: this.current, autoArrangeLocked: false },
      handlers: {
        showPlacement: () => this.apply('placement'),
        showServer: () => this.apply('server'),
        showData: () => this.apply('data'),
        autoArrange: () => this._onAutoArrange(),
      },
    }).mount(root);
    if (onWired) onWired();
    return true;
  }

  apply(name) {
    if (!this._view) return;
    this.current = name;
    this._view.set({ current: name });
    const title = this._doc.getElementById('pageTitle');
    if (title) title.textContent = AdvancedSubtabs.TITLES[name] || AdvancedSubtabs.TITLES.placement;
  }

  lockAutoArrange(locked) {
    if (this._view) this._view.set({ autoArrangeLocked: !!locked });
  }

  settled() {
    return this._view ? this._view.settled() : Promise.resolve();
  }
}
