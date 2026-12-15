import ResonantView from '../../../llm-server/ui/js/resonant/ResonantView.js';

export default class ExtensionAddMenu {
  static MARKUP = '<button type="button" class="settings-subtab-add" id="extAddBtn" title="Add an extension" aria-label="Add an extension" '
    + 'aria-haspopup="menu" res-onclick="res.toggle" res-attr="{ \'aria-expanded\': open ? \'true\' : \'false\' }">+</button>'
    + '<div class="settings-add-menu" id="extAddMenu" role="menu" res-attr="{ hidden: !open }">'
    + '<button type="button" role="menuitem" id="ext-new-btn" res-onclick="res.newExtension">New Extension</button>'
    + '<button type="button" role="menuitem" id="ext-install-btn" res-onclick="res.installZip">Install from .zip</button>'
    + '</div>';

  constructor({ host, onNewExtension, onInstallZip }) {
    this._host = host;
    this._onNewExtension = onNewExtension;
    this._onInstallZip = onInstallZip;
    this._view = null;
    this._onDocumentClick = (e) => { if (!this._host.contains(e.target)) this.close(); };
    this._onKeyDown = (e) => { if (e.key === 'Escape') this.close(); };
  }

  mount() {
    if (!this._host) return;
    this._view = new ResonantView({
      markup: ExtensionAddMenu.MARKUP,
      state: { open: false },
      handlers: {
        toggle: () => this.toggle(),
        newExtension: () => this._choose(this._onNewExtension),
        installZip: () => this._choose(this._onInstallZip),
      },
    }).mount(this._host);
    this._view.flush();
  }

  isOpen() {
    return !!this._view && this._view.state.open === true;
  }

  toggle() {
    if (this.isOpen()) this.close();
    else this.open();
  }

  open() {
    if (!this._view || this.isOpen()) return;
    this._view.set({ open: true }).flush();
    document.addEventListener('click', this._onDocumentClick, true);
    document.addEventListener('keydown', this._onKeyDown);
  }

  close() {
    if (!this.isOpen()) return;
    this._view.set({ open: false }).flush();
    document.removeEventListener('click', this._onDocumentClick, true);
    document.removeEventListener('keydown', this._onKeyDown);
  }

  _choose(handler) {
    this.close();
    handler();
  }
}
