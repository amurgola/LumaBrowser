import UiParts from '../templates/UiParts.js';

export default class ModelsDirControls {
  static MARKUP = '<div class="models-controls" res-display="hasDirConfig">'
    + '<input type="text" class="models-path-input" id="imgModelsPathInput" res="dirPath" '
    + 'res-style="dirIsDefault ? \'is-default\' : \'\'" res-attr="{ placeholder: dirDefault, title: dirTitle }" '
    + 'res-onchange="res.dirChanged" res-onkeydown="res.dirKey"> '
    + UiParts.button({ label: 'Browse…', on: 'dirBrowse', small: true, data: { act: 'dir-browse' } }) + ' '
    + UiParts.button({
      label: 'Use default', on: 'dirReset', small: true, data: { act: 'dir-reset' }, display: '!dirIsDefault',
    }) + ' '
    + '<span class="path-hint-status" data-img-dir-status res="dirStatus" res-style="dirStatusTone"></span>'
    + '</div>';

  static state(cfg) {
    const isDefault = !!(cfg && cfg.isUsingDefault);
    return {
      hasDirConfig: !!cfg,
      dirPath: (cfg && cfg.effectivePath) || '',
      dirDefault: (cfg && cfg.defaultPath) || '',
      dirIsDefault: isDefault,
      dirTitle: isDefault
        ? 'Default location. Type or browse to point at an existing image-model library.'
        : 'Custom path. Default is ' + ((cfg && cfg.defaultPath) || ''),
      dirStatus: '',
      dirStatusTone: '',
    };
  }

  constructor(getApi, getState, onSaved) {
    this._api = getApi;
    this._state = getState;
    this._onSaved = onSaved;
  }

  handlers() {
    return {
      dirChanged: () => this.save((this._state().dirPath || '').trim() || null),
      dirKey: (_item, event) => {
        if (event.key !== 'Enter') return;
        event.preventDefault();
        event.target.blur();
      },
      dirBrowse: () => this._browse(),
      dirReset: () => { this._state().dirPath = ''; return this.save(null); },
    };
  }

  async save(dir) {
    this._setStatus('', 'Saving…');
    try {
      const result = await this._api().setModelsDir(dir);
      if (result && result.success === false) { this._setStatus('bad', result.error || 'Save failed.'); return; }
      this._setStatus('ok', 'Saved.');
      await this._onSaved();
    } catch (err) { this._setStatus('bad', (err && err.message) || 'Save failed.'); }
  }

  async _browse() {
    try {
      const result = await this._api().pickModelsDir();
      if (!result || result.canceled || !result.dir) return;
      this._state().dirPath = result.dir;
      await this.save(result.dir);
    } catch (_) {}
  }

  _setStatus(tone, text) {
    const state = this._state();
    state.dirStatusTone = tone;
    state.dirStatus = text || '';
  }
}
