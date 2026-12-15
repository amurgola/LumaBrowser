export default class ModelFrameworkPin {
  constructor(ctx) {
    this._ctx = ctx;
  }

  static entries(m, frameworks, { path, key }) {
    const served = m.servedBy || {};
    const format = frameworks && frameworks.view && served.format ? frameworks.format(served.format) : null;
    if (!path || !format || !format.needsChoice) return [];
    const current = format.frameworkIds.includes(served.pinnedFrameworkId) ? served.pinnedFrameworkId : '';
    const options = [{ value: '', label: `Default (${frameworks.nameOf(format.defaultFrameworkId) || format.defaultFrameworkId})` }]
      .concat(format.frameworkIds.map((id) => ({ value: id, label: frameworks.nameOf(id) || id })));
    return [{
      key: 'pin', kind: 'pin', target: key, path, value: current, savedValue: current, options,
      busy: false, statusText: '', statusTone: '',
    }];
  }

  async save(pin) {
    const api = this._ctx.api;
    if (!pin || !api || typeof api.setModelFramework !== 'function') return;
    pin.busy = true;
    const res = await api.setModelFramework(pin.path, pin.value || null);
    pin.busy = false;
    if (!(res && res.success)) {
      Object.assign(pin, { value: pin.savedValue, statusTone: 'bad', statusText: (res && res.error) || 'Save failed.' });
      return;
    }
    this._storeView(res.view);
    this._reportStoppedServer(res.serverStopped);
    this._ctx.refreshLibrary();
  }

  _storeView(view) {
    const store = this._ctx.frameworks;
    if (view && store && typeof store.setView === 'function') store.setView(view);
  }

  _reportStoppedServer(serverStopped) {
    const defaults = this._ctx.cards.defaults;
    if (serverStopped && defaults && typeof defaults.showSaveNote === 'function') defaults.showSaveNote(true);
  }
}
