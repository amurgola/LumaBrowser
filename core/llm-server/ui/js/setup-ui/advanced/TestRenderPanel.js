import ResonantView from '../../resonant/ResonantView.js';
import UiParts from '../../templates/UiParts.js';
import PlacementTemplates from './PlacementTemplates.js';
import TestRenderTables from './TestRenderTables.js';

export default class TestRenderPanel {
  static PER_PROCESS_NOTE = 'Per-model VRAM unavailable on this GPU/driver (WDDM hides per-process memory): per-GPU peaks below.';

  static MARKUP = '<div class="card-head"><h3 class="card-title">Test render</h3>'
    + UiParts.button({ label: 'Run test', on: 'run', small: true, attrs: 'disabled: running' }).replace('<button ', '<button id="advTest" ')
    + '</div>'
    + '<div class="adv-lane-meta">Ask the LLM for a cat, then to add a funny hat: measures real time and records each model’s peak VRAM/RAM (required before allocation).</div>'
    + '<div class="adv-status" id="advTestStatus" res="status"></div>'
    + '<div class="adv-test-row" id="advTestRow" res="steps" res-use="advTestStep" res-container></div>'
    + '<div id="advTestVram">'
    + '<div class="adv-test-heading" res-display="vramRows.length">Peak VRAM / RAM during this run (saved as the model’s footprint)</div>'
    + '<table class="luma-table" res-display="vramRows.length"><tbody res="vramRows" res-use="advVramRow" res-container></tbody></table>'
    + `<div class="adv-grid-note" res-display="perProcessMissing">${TestRenderPanel.PER_PROCESS_NOTE}</div>`
    + '<table class="luma-table" res-display="deviceRows.length"><tbody res="deviceRows" res-use="advDeviceRow" res-container></tbody></table>'
    + '</div>'
    + '<div id="advTestPlacement">'
    + '<div class="adv-test-heading" res-display="placementRows.length">Where each model ran</div>'
    + '<table class="luma-table" res-display="placementRows.length"><tbody res="placementRows" res-use="advPlacementRow" res-container></tbody></table>'
    + '</div>';

  constructor(view) {
    this._view = view;
    this._unsubscribe = null;
    this._panel = null;
  }

  mount(host) {
    this._panel = new ResonantView({
      markup: TestRenderPanel.MARKUP,
      templates: PlacementTemplates.testRender(),
      state: { running: false, status: '', steps: [], vramRows: [], perProcessMissing: false, deviceRows: [], placementRows: [] },
      handlers: { run: () => this.run() },
    }).mount(host);
    return this;
  }

  async run() {
    const api = this._view.placementApi();
    if (!api) return;
    this._panel.set({ running: true, status: 'Starting…', steps: [], vramRows: [], perProcessMissing: false, deviceRows: [], placementRows: [] });
    this._follow(api);
    try {
      await this._runAndShow(api);
    } catch (e) { this._say('Test failed: ' + (e && e.message)); } finally {
      this._panel.set({ running: false });
      this._stopFollowing();
    }
  }

  settled() {
    return this._panel.settled();
  }

  static statusText(evt) {
    const p = evt.payload;
    if (evt.type === 'status') return (p && p.label ? p.label + ': ' : '') + (p && p.phase || '…');
    if (evt.type === 'step') {
      return p.label + ' ' + (p.ok ? 'done' : 'failed') + ' in ' + (p.ms / 1000).toFixed(1) + 's'
        + (p.ok ? '' : ': ' + (p.error || 'no image'));
    }
    return null;
  }

  async _runAndShow(api) {
    const r = await api.runTest();
    if (!(r && r.success)) { this._say('Test failed: ' + ((r && r.error) || 'unknown')); return; }
    this._say('Total: ' + (r.totalMs / 1000).toFixed(1) + 's');
    await this._showResults(r);
    await this._refreshGate(api);
  }

  async _refreshGate(api) {
    try {
      const cfg = await api.getConfig();
      if (cfg && cfg.config) {
        this._view.model.applyConfig(cfg.config);
        this._view.render();
      }
    } catch (_) {}
  }

  _follow(api) {
    this._stopFollowing();
    this._unsubscribe = api.onTestEvent((evt) => {
      if (!evt) return;
      const text = TestRenderPanel.statusText(evt);
      if (text != null) this._say(text);
    });
  }

  _stopFollowing() {
    if (!this._unsubscribe) return;
    try { this._unsubscribe(); } catch (_) {}
    this._unsubscribe = null;
  }

  async _showResults(r) {
    const steps = [];
    for (const step of (r.steps || [])) steps.push(await this._step(step, steps.length));
    const isAvailable = (key) => this._view.model.itemAvailable(key);
    this._panel.set({
      steps,
      vramRows: TestRenderTables.vramRows(r.vram, isAvailable),
      perProcessMissing: !!(r.vram && !r.vram.perProcessAvailable),
      deviceRows: r.vram ? TestRenderTables.deviceRows(r.vram.devices) : [],
      placementRows: TestRenderTables.placementRows(r.placement, isAvailable),
    });
  }

  async _step(step, index) {
    const detail = step.ok ? '' : (step.error ? ': ' + step.error : ' (no image)');
    return {
      key: 's' + index,
      src: await this._imageSrc(step),
      label: step.label,
      detail: ' · ' + (step.ms / 1000).toFixed(1) + 's' + detail,
      timing: TestRenderTables.timing(step.timing),
    };
  }

  async _imageSrc(step) {
    const artifacts = this._view.artifactApi();
    if (!step.artifactId || !artifacts || !artifacts.get) return '';
    try {
      const ar = await artifacts.get(step.artifactId);
      const art = ar && ar.artifact;
      if (art && art.content) return 'data:' + (art.language || 'image/png') + ';base64,' + art.content;
    } catch (_) {}
    return '';
  }

  _say(text) {
    this._panel.set({ status: text || '' });
  }
}
