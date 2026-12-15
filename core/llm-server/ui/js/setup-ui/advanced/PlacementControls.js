import PlacementStaleNotice from './PlacementStaleNotice.js';

export default class PlacementControls {
  static SNAPSHOT_REFRESH_MS = 1500;

  static MS_PER_MINUTE = 60000;

  constructor(view) {
    this._view = view;
    this._drawnConfig = null;
  }

  data() {
    const model = this._view.model;
    const row = { canApply: !!model.canApply };
    if (model.config === this._drawnConfig) return row;
    this._drawnConfig = model.config;
    return {
      ...row,
      autoStart: !!(model.config && model.config.autoStart),
      autoStopMinutes: Math.round(((model.config && model.config.autoStopMs) || 0) / PlacementControls.MS_PER_MINUTE),
    };
  }

  async save() {
    const api = this._view.placementApi();
    if (!api) return;
    this._view.status('Saving…');
    try {
      const r = await api.setConfig(this._savePayload());
      if (r && r.success) await this._saved(r.config);
      else this._view.status('Save failed: ' + ((r && r.error) || 'unknown'));
    } catch (e) { this._view.status('Save failed: ' + (e && e.message)); }
  }

  async autoArrange() {
    const api = this._view.placementApi();
    if (!api) return;
    this._view.status('Resetting to automatic…');
    try {
      const r = await api.autoArrange();
      if (r && r.success) {
        this._view.model.applyConfig(r.config);
        this._view.render();
        this._view.status('Reset to automatic placement.');
      }
    } catch (e) { this._view.status('Failed: ' + (e && e.message)); }
  }

  async lifecycle(which) {
    const api = this._view.placementApi();
    if (!api) return;
    this._view.status(which === 'start' ? 'Starting all servers…' : 'Stopping…');
    try {
      const r = which === 'start' ? await api.start() : await api.stop();
      this._view.status(PlacementControls._lifecycleText(which, r));
      setTimeout(() => this._view.refreshSnapshot(), PlacementControls.SNAPSHOT_REFRESH_MS);
    } catch (e) { this._view.status('Failed: ' + (e && e.message)); }
  }

  static _lifecycleText(which, r) {
    if (!(r && r.success)) return 'Failed: ' + ((r && r.error) || '');
    return which === 'start' ? 'Started.' : 'Stopped.';
  }

  _savePayload() {
    const { autoStart, autoStopMinutes } = this._view.controlValues();
    const autoStopMs = Math.max(0, Number(autoStopMinutes) || 0) * PlacementControls.MS_PER_MINUTE;
    return { layout: this._view.model.layout, autoStart: !!autoStart, autoStopMs };
  }

  async _saved(config) {
    this._view.model.applyConfig(config);
    this._view.render();
    await this._view.refreshSnapshot();
    this._view.status('Saved.' + (this._view.model.canApply ? '' : ' Run a test render to enable allocation.')
      + (this._view.stale.entries().length ? PlacementStaleNotice.SAVED_HINT : ''));
  }
}
