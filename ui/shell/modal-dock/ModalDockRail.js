import ResonantView from '../../../core/llm-server/ui/js/resonant/ResonantView.js';

export default class ModalDockRail {
  static HOST_ID = 'modalDock';

  static CLOSE_ICON = '<svg viewBox="0 0 14 14" width="10" height="10" aria-hidden="true">'
    + '<path d="M3.5 3.5l7 7m0-7l-7 7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" fill="none"/></svg>';

  static MARKUP = '<div class="modal-dock-chips" res="chips" res-use="modalDockChip" res-container></div>';

  static CHIP = '<span class="modal-dock-chip">'
    + '<button type="button" class="modal-dock-open" res-attr="{ \'aria-label\': item.restoreLabel }" res-onclick="res.restore">'
    + '<span class="modal-dock-title" res-prop="title"></span></button>'
    + '<button type="button" class="modal-dock-x" res-attr="{ \'aria-label\': item.closeLabel }" res-onclick="res.close">'
    + ModalDockRail.CLOSE_ICON + '</button></span>';

  constructor({ doc = document, ipc = window.ipcBridge } = {}) {
    this._doc = doc;
    this._ipc = ipc;
    this._view = null;
  }

  async install() {
    const host = this._doc.getElementById(ModalDockRail.HOST_ID);
    if (!host || !this._ipc) return;
    this._view = new ResonantView({
      markup: ModalDockRail.MARKUP,
      templates: { modalDockChip: ModalDockRail.CHIP },
      state: { chips: [] },
      handlers: {
        restore: (chip) => this._ipc.invoke('core.modalDock.restore', chip.key),
        close: (chip) => this._ipc.invoke('core.modalDock.close', chip.key),
      },
    }).mount(host);
    this._ipc.on('core.modalDock.changed', (chips) => this._show(chips));
    try { this._show(await this._ipc.invoke('core.modalDock.list')); } catch (_) {}
  }

  settled() {
    return this._view ? this._view.settled() : Promise.resolve();
  }

  _show(chips) {
    this._view.set({ chips: (Array.isArray(chips) ? chips : []).map(ModalDockRail._chip) });
  }

  static _chip(chip) {
    const title = String(chip.title || '');
    return { key: String(chip.key), title, restoreLabel: `Show ${title} again`, closeLabel: `Close ${title}` };
  }
}
