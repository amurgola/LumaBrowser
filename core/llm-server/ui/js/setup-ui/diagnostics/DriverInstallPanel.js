import ResonantView from '../../resonant/ResonantView.js';
import CopyFlash from '../CopyFlash.js';
import StatusLine from '../StatusLine.js';
import UiParts from '../../templates/UiParts.js';

export default class DriverInstallPanel {
  static ID = 'driverInstallPanel';
  static SLOT = '#gpuBody .driver-install-slot';
  static COPY_LABEL = 'Copy command';
  static WAITING = 'A terminal window is opening. Enter your sudo password there and wait for it to finish; this page updates when it is done.';

  static MARKUP = `<div id="${DriverInstallPanel.ID}" class="gpu-item driver-install" res-display="shown">`
    + '<div class="gpu-head"><span class="gpu-name">Intel compute drivers</span><span class="luma-badge warn">missing</span></div>'
    + '<div class="kv-list">'
    + '<p>LumaBrowser found Intel hardware whose compute drivers are not installed. This is what it would install, and why. Nothing runs until you click Install.</p>'
    + '<ul res="pieces" res-use="driverPiece" res-container></ul>'
    + '<p res-display="command"><strong>What will happen:</strong> a terminal window opens on <span res="distro"></span> and runs the command '
    + 'below with <span res="manager"></span>. sudo asks for your password in that window; LumaBrowser never sees it. The host is re-probed when it finishes.</p>'
    + '<pre data-driver-command res="command" res-display="command"></pre>'
    + '<ul class="driver-notes" res="notes" res-use="driverNote" res-container res-display="notes.length"></ul>'
    + '<div class="gpu-health-actions">'
    + UiParts.button({
      label: 'Install in a terminal', on: 'install', tone: 'primary', small: true,
      data: { 'install-drivers': '' }, display: 'command', attrs: 'disabled: busy',
    })
    + UiParts.button({
      labelVar: 'copyLabel', on: 'copy', small: true, data: { 'copy-driver-cmd': '' }, display: 'command',
    })
    + '<span class="gpu-health-status" data-driver-status res="statusText" res-style="statusLineTone"></span>'
    + '</div></div></div>';

  static PIECE = '<li><strong res-prop="label"></strong>: <span res-prop="why"></span> '
    + '<span class="muted-inline" res-display="packagesText"><span res-prop="packagesLabel"></span>: <code res-prop="packagesText"></code></span>'
    + '<span class="muted-inline" res-display="!packagesText">No package on this distribution; see the notes below.</span></li>';

  static NOTE = '<li res-prop="text"></li>';

  constructor({ api, doc = document, reload }) {
    this._api = api || null;
    this._doc = doc;
    this._reload = reload || (() => {});
    this._view = null;
  }

  async render() {
    if (!this._api || typeof this._api.getDriverInstallPlan !== 'function') { this._hide(); return; }
    let res;
    try { res = await this._api.getDriverInstallPlan(); } catch (_) { this._hide(); return; }
    const plan = res && res.success ? res.plan : null;
    if (!plan || !plan.applicable) { this._hide(); return; }
    const view = this._mounted();
    if (!view) return;
    view.set(DriverInstallPanel.state(plan));
    await view.settled();
  }

  static state(plan) {
    return {
      shown: true,
      distro: plan.distro || 'this host',
      manager: plan.manager || '',
      command: plan.command || '',
      pieces: (plan.pieces || []).map((piece, index) => ({
        key: `${index}:${piece.label}`,
        label: piece.label,
        why: piece.why,
        packagesLabel: piece.packages && piece.packages.length === 1 ? 'Package' : 'Packages',
        packagesText: piece.packages ? piece.packages.join(' ') : '',
      })),
      notes: (plan.notes || []).map((text, index) => ({ key: String(index), text })),
      copyLabel: DriverInstallPanel.COPY_LABEL,
      statusText: '',
      statusLineTone: '',
      busy: false,
    };
  }

  async install() {
    const state = this._view.state;
    const status = StatusLine.on(state);
    if (!this._api || typeof this._api.installDrivers !== 'function') { status('bad', 'installDrivers is unavailable.'); return; }
    state.busy = true;
    status('working', DriverInstallPanel.WAITING);
    try {
      const res = await this._api.installDrivers();
      if (!res || !res.success || !res.ok) {
        status('bad', (res && res.error) || 'The install did not finish.');
        state.busy = false;
        return;
      }
      status('ok', 'Installed: re-probing the host…');
      await this._reload();
    } catch (err) {
      status('bad', err.message || 'Unexpected failure');
      state.busy = false;
    }
  }

  copy() {
    const state = this._view.state;
    return CopyFlash.copy(state, 'copyLabel', state.command);
  }

  settled() {
    return this._view ? this._view.settled() : Promise.resolve();
  }

  _hide() {
    if (this._view) this._view.set({ shown: false });
  }

  _mounted() {
    if (this._view) return this._view;
    const slot = this._doc.querySelector(DriverInstallPanel.SLOT);
    if (!slot) return null;
    this._view = new ResonantView({
      markup: DriverInstallPanel.MARKUP,
      templates: { driverPiece: DriverInstallPanel.PIECE, driverNote: DriverInstallPanel.NOTE },
      state: { ...DriverInstallPanel.state({ pieces: [], notes: [] }), shown: false },
      handlers: { install: () => this.install(), copy: () => this.copy() },
    }).mount(slot);
    return this._view;
  }
}
