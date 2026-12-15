import UiTemplates from '../../templates/UiTemplates.js';
import PlacementFit from './PlacementFit.js';
import PlacementLayoutModel from './PlacementLayoutModel.js';

export default class PlacementPreviewMode {
  static BANNER = 'Preview: not this PC';
  static NOTE = 'This is what automatic setup would choose on that PC. Sizes are the planner\'s estimates. Nothing here is saved or loaded.';
  static THIS_PC = 'This PC';
  static THIS_PC_KEY = 'this-pc';

  constructor(view) {
    this._view = view;
    this._rigs = [];
    this._preview = null;
    this._real = null;
  }

  get active() {
    return !!this._preview;
  }

  async load() {
    const api = this._view.placementApi();
    if (!api || typeof api.previewRig !== 'function') return;
    try {
      const reply = await api.previewRig(null);
      this._rigs = (reply && reply.rigs) || [];
    } catch (_) { this._rigs = []; }
  }

  rigs() {
    if (!this._rigs.length) return [];
    const current = this._preview ? this._preview.rig.id : '';
    const rigs = [{ key: PlacementPreviewMode.THIS_PC_KEY, label: PlacementPreviewMode.THIS_PC, active: current === '', rig: '' }];
    for (const rig of this._rigs) rigs.push({ key: 'rig-' + rig.id, label: rig.label, active: rig.id === current, rig: rig.id });
    return rigs;
  }

  banner() {
    return UiTemplates.notice({
      kind: 'warn',
      title: PlacementPreviewMode.BANNER + ' (' + this._preview.rig.label + ')',
      text: PlacementPreviewMode.NOTE,
      list: this._preview.summary || [],
      listCls: 'adv-preview-summary',
    }, { key: 'preview-' + this._preview.rig.id, cls: 'adv-preview-banner', dismissible: false });
  }

  async show(rigId) {
    if (!rigId) { this.leave(); this._view.render(); return; }
    const preview = await this._fetch(rigId);
    if (!preview) { this._view.status('The preview could not be planned.'); return; }
    this._enter(preview);
    this._view.render();
  }

  leave() {
    if (!this._real) return;
    this._view.model = this._real.model;
    this._view.fit = this._real.fit;
    this._real = null;
    this._preview = null;
  }

  async _fetch(rigId) {
    try {
      const reply = await this._view.placementApi().previewRig(rigId);
      return (reply && reply.preview) || null;
    } catch (_) {
      return null;
    }
  }

  _enter(preview) {
    if (!this._real) this._real = { model: this._view.model, fit: this._view.fit };
    const model = new PlacementLayoutModel();
    model.applyConfig(preview.config);
    model.setSnapshot(preview.snapshot);
    this._view.model = model;
    this._view.fit = new PlacementFit(model);
    this._preview = preview;
  }
}
