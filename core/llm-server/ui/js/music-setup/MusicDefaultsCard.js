import Dom from '../dom/Dom.js';
import ResonantView from '../resonant/ResonantView.js';
import CardHead from '../setup-ui/CardHead.js';

export default class MusicDefaultsCard {
  static UNLOAD_OPTIONS = [[0, 'Never'], [5 * 60000, '5 min'], [10 * 60000, '10 min'], [30 * 60000, '30 min']];

  static DEFAULT_MAX_SEC = 300;

  static MARKUP = '<div class="music-gate-note" res="gateNote" res-display="gateNote"></div>'
    + '<div res-style="gated ? \'music-gated\' : \'\'">'
    + '<div class="defaults-row"><label>Enable music generation</label>'
    + '<input type="checkbox" id="musicEnabledChk" res="enabled" res-attr="{ disabled: gated }" res-onchange="res.toggleEnabled"></div>'
    + '<div class="defaults-row"><label>Default model</label>'
    + '<select id="musicModelSel" res="modelId" res-options="modelOptions" res-attr="{ disabled: gated }" res-onchange="res.save"></select></div>'
    + '<div class="defaults-row"><label>Seed <span class="luma-muted">(blank = random)</span></label>'
    + '<input type="number" id="musicSeedInp" res="seed" placeholder="random" res-attr="{ disabled: gated }" res-onchange="res.save"></div>'
    + '<div class="defaults-row"><label>Max song length (sec)</label>'
    + '<input type="number" id="musicMaxDurInp" res="maxDurationSec" min="30" max="300" res-attr="{ disabled: gated }" res-onchange="res.save"></div>'
    + '<div class="defaults-row"><label>Unload after idle</label>'
    + '<select id="musicUnloadSel" res="autoUnloadMs" res-options="unloadOptions" res-attr="{ disabled: gated }" res-onchange="res.save"></select></div>'
    + '</div>';

  constructor(panel) {
    this._panel = panel;
    this._view = null;
    this._head = null;
  }

  paint() {
    const body = Dom.byId('musicDefaultsBody');
    const view = this._panel.view;
    if (!body || !view) return;
    const installed = ((view.models && view.models.models) || []).filter((m) => m.installed);
    const runtime = this._panel.runtimeRow();
    const gate = { serverMissing: !(runtime && runtime.installed), modelMissing: !installed.length };
    gate.gated = gate.serverMissing || gate.modelMissing;
    this._paintPill(gate.gated, view.enabled);
    this._ensureView(body);
    this._view.set(MusicDefaultsCard.state(view, installed, gate));
  }

  settled() {
    return this._view ? this._view.settled() : Promise.resolve();
  }

  static state(view, installed, gate) {
    const d = view.defaults || {};
    const modelOptions = installed.length
      ? installed.map((m) => ({ value: m.id, label: m.label }))
      : [{ value: '', label: 'No model downloaded yet' }];
    const unloadOptions = MusicDefaultsCard.UNLOAD_OPTIONS.map(([ms, label]) => ({ value: String(ms), label }));
    const pick = (options, value) => (options.some((o) => o.value === value) ? value : options[0].value);
    return {
      gated: gate.gated,
      gateNote: MusicDefaultsCard._gateNote(gate),
      enabled: !!view.enabled,
      modelOptions,
      modelId: pick(modelOptions, d.modelId || ''),
      seed: d.seed != null ? String(Number(d.seed)) : '',
      maxDurationSec: String(Number(d.maxDurationSec) || MusicDefaultsCard.DEFAULT_MAX_SEC),
      unloadOptions,
      autoUnloadMs: pick(unloadOptions, String(Number(d.autoUnloadMs))),
    };
  }

  static _gateNote(gate) {
    if (gate.serverMissing) return 'Install the SGLang-Omni server first. These settings unlock once it is installed and a model is downloaded.';
    if (gate.modelMissing) return 'Download a music model first. These settings unlock once one is installed.';
    return '';
  }

  _ensureView(body) {
    if (this._view && this._view.isMounted) return;
    body.className = '';
    this._view = new ResonantView({
      markup: MusicDefaultsCard.MARKUP,
      state: MusicDefaultsCard.state({}, [], { gated: false }),
      handlers: { save: () => this._save(), toggleEnabled: () => this._setEnabled() },
    }).mount(body);
  }

  _paintPill(gated, enabled) {
    if (!this._head) this._head = new CardHead(document, 'musicDefaultsPill');
    this._head.pill(gated ? 'Needs setup' : enabled ? 'Enabled' : 'Disabled', gated ? 'accent' : enabled ? 'ok' : 'accent');
  }

  async _setEnabled() {
    const enabled = !!this._view.state.enabled;
    await this._panel.api().setEnabled(enabled);
    this._panel.view.enabled = enabled;
    this.paint();
  }

  async _save() {
    const state = this._view.state;
    const seed = String(state.seed ?? '').trim();
    await this._panel.api().setDefaults({
      modelId: state.modelId || null,
      seed: seed === '' ? null : Number(seed),
      maxDurationSec: Number(state.maxDurationSec) || MusicDefaultsCard.DEFAULT_MAX_SEC,
      autoUnloadMs: Number(state.autoUnloadMs),
    });
  }
}
