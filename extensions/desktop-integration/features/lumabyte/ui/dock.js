import ResonantView from '../../../../../core/llm-server/ui/js/resonant/ResonantView.js';

class LumabyteDock {
  constructor() {
    this._view = new ResonantView({
      state: { entered: false, open: false, busy: false, title: `Lumabyte on ${LumabyteDock._label()}` },
      handlers: { toggle: () => window.lumabyte.dock('toggle') },
    }).mount(document.body).flush();
  }

  start() {
    requestAnimationFrame(() => this._view.set({ entered: true }).flush());
    window.lumabyte.onDock((dockState) => this._view.set({ open: !!(dockState && dockState.open), busy: !!(dockState && dockState.busy) }));
  }

  static _label() {
    return new URLSearchParams(location.search).get('label') || 'this window';
  }
}

new LumabyteDock().start();
