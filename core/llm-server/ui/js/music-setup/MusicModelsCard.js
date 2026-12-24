import ByteFormatter from '../format/ByteFormatter.js';
import Dom from '../dom/Dom.js';
import Dialogs from '../dialogs/Dialogs.js';
import ResonantView from '../resonant/ResonantView.js';
import CardHead from '../setup-ui/CardHead.js';
import UiParts from '../templates/UiParts.js';

export default class MusicModelsCard {
  static MARKUP = '<div class="music-gate-note" res-display="serverMissing">Install the SGLang-Omni server above first. Music models can only run through it.</div>'
    + '<div res-style="serverMissing ? \'music-gated\' : \'\'" res="rows" res-use="musicModelRow" res-empty="musicNoModels" res-container></div>';

  static TEMPLATES = {
    musicModelRow: '<div class="kv-row" style="align-items:start">'
      + '<span><strong res-prop="label"></strong><br><span class="luma-muted" res-prop="blurb"></span>'
      + '<span res-display="item.licenseNote"><br><span class="luma-muted" res-prop="licenseNote"></span></span>'
      + '<span res-display="item.error"><br><span class="plan-error-advice" res-prop="error"></span></span></span>'
      + '<span style="display:flex;gap:6px;align-items:center;flex-wrap:wrap" res-prop="actions" res-use="musicModelAction" res-use-by="kind" res-container></span>'
      + '</div>',
    musicModelAction: UiParts.button({
      labelProp: 'label', on: 'download', tone: 'primary', small: true,
      attrs: '\'data-download\': item.id, disabled: item.disabled',
    }),
    'musicModelAction:progress': '<span style="display:contents"><span class="luma-muted" id="musicDlProgress" res-prop="text"></span>'
      + UiParts.button({ label: 'Cancel', on: 'cancel', small: true, attrs: '\'data-cancel\': item.id' }) + '</span>',
    'musicModelAction:installed': '<span style="display:contents"><span class="luma-badge ok">Installed</span>'
      + UiParts.button({ label: 'Delete', on: 'remove', tone: 'danger', small: true, attrs: '\'data-delete\': item.id' }) + '</span>',
    musicNoModels: '<span class="luma-muted">No music models in the catalog.</span>',
  };

  constructor(panel) {
    this._panel = panel;
    this._view = null;
    this._head = null;
  }

  paint() {
    const body = Dom.byId('musicModelsBody');
    const view = this._panel.view;
    if (!body || !view) return;
    const models = MusicModelsCard._models(view);
    const runtime = this._panel.runtimeRow();
    const serverMissing = !(runtime && runtime.installed);
    this._paintPill(models.filter((m) => m.installed).length, serverMissing);
    this._ensureView(body);
    this._view.set({ serverMissing, rows: models.map((m) => this._row(m, serverMissing)) });
  }

  patchDownloadRow() {
    const dl = this._panel.activeDl;
    if (!this._view || !dl || !this._panel.view) return;
    const rows = this._view.state.rows;
    const index = rows.findIndex((row) => row.key === dl.modelId);
    const model = MusicModelsCard._models(this._panel.view).find((m) => m.id === dl.modelId);
    if (index === -1 || !model) return;
    rows.set(index, this._row(model, !!this._view.state.serverMissing));
  }

  settled() {
    return this._view ? this._view.settled() : Promise.resolve();
  }

  static progressText(dl) {
    const pct = dl.total ? Math.round((dl.received / dl.total) * 100) : 0;
    return `${ByteFormatter.bytes(dl.received)} / ${ByteFormatter.bytes(dl.total)} (${pct}%)`;
  }

  static _models(view) {
    return (view.models && view.models.models) || [];
  }

  _ensureView(body) {
    if (this._view && this._view.isMounted) return;
    body.className = '';
    const api = () => this._panel.api();
    this._view = new ResonantView({
      markup: MusicModelsCard.MARKUP,
      templates: MusicModelsCard.TEMPLATES,
      state: { serverMissing: false, rows: [] },
      handlers: {
        download: (action) => { api().downloadModel(action.id); },
        cancel: () => api().cancelDownload(),
        remove: async (action) => {
          if (!await Dialogs.confirm('Delete this model snapshot from disk?')) return;
          await api().deleteModel(action.id);
          this._panel.refreshAll();
        },
      },
    }).mount(body);
  }

  _paintPill(installedCount, serverMissing) {
    if (!this._head) this._head = new CardHead(document, 'musicModelsPill');
    const text = serverMissing ? 'Server needed' : installedCount ? `${installedCount} installed` : 'None installed';
    this._head.pill(text, installedCount ? 'ok' : 'accent');
  }

  _row(m, serverMissing) {
    const activeDl = this._panel.activeDl;
    const dl = activeDl && activeDl.modelId === m.id ? activeDl : null;
    return {
      key: m.id,
      label: m.label,
      blurb: m.blurb || '',
      licenseNote: m.licenseNote || '',
      error: (dl && dl.error) || '',
      actions: [this._action(m, dl, serverMissing)],
    };
  }

  _action(m, dl, serverMissing) {
    if (dl && !dl.error) return { key: 'progress', kind: 'progress', id: m.id, text: MusicModelsCard.progressText(dl) };
    if (m.installed) return { key: 'installed', kind: 'installed', id: m.id };
    return { key: 'download', kind: 'download', id: m.id, label: `Download (${ByteFormatter.bytes(m.sizeBytes)})`, disabled: !!(this._panel.activeDl || serverMissing) };
  }
}
