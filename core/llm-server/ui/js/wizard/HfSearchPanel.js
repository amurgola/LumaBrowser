import ByteFormatter from '../format/ByteFormatter.js';
import QuantText from '../setup/QuantText.js';
import HostPlatform from './HostPlatform.js';

export default class HfSearchPanel {
  static RESULT_LIMIT = 20;

  constructor(wizard, live, isMac) {
    this._wizard = wizard;
    this._live = live;
    this._isMac = isMac != null ? !!isMac : HostPlatform.isMac();
  }

  entry() {
    return {
      key: 'search',
      query: '',
      busy: false,
      mlxOffered: this._isMac,
      mlx: false,
      status: '',
      statusBad: false,
      results: [],
      pick: this._pickEntries(),
      run: () => this.search(),
      onKey: (_entry, event) => { if (event.key === 'Enter') { event.preventDefault(); this.search(); } },
      onToggle: () => this._onMlx(),
    };
  }

  async search() {
    const search = this._live();
    if (!search) return;
    Object.assign(search, { busy: true, status: 'Searching…', statusBad: false, results: [] });
    let result;
    try {
      result = await this._wizard.api().searchModels({ query: search.query.trim(), limit: HfSearchPanel.RESULT_LIMIT, mlx: search.mlx, fit: true });
    } catch (e) { result = { success: false, error: e.message }; }
    search.busy = false;
    if (!result || !result.success) {
      Object.assign(search, { status: (result && result.error) || 'Search failed.', statusBad: true });
      return;
    }
    const rows = result.results || [];
    search.status = rows.length ? `${rows.length} models: trending first, sized for this PC` : 'No matches.';
    search.results = rows.map((model) => this._resultRow(model));
  }

  _onMlx() {
    const search = this._live();
    this._wizard.state.override = null;
    if (!search) return;
    search.pick = [];
    if (search.query.trim()) this.search();
  }

  _resultRow(model) {
    const downloads = model.downloads >= 1000 ? (model.downloads / 1000).toFixed(0) + 'k' : String(model.downloads);
    return {
      key: model.repoId,
      repoId: model.repoId,
      downloadsText: `↓ ${downloads}${model.gated ? ' · gated' : ''}`,
      open: false,
      loaded: false,
      loading: false,
      error: '',
      meta: '',
      empty: false,
      quants: [],
      run: (row) => this._toggle(row),
    };
  }

  async _toggle(row) {
    row.open = !row.open;
    if (!row.open || row.loaded || row.loading) return;
    row.loading = true;
    const search = this._live();
    let result;
    try { result = await this._wizard.api().expandModelRepo(row.repoId, { mlx: !!(search && search.mlx) }); } catch (e) { result = { success: false, error: e.message }; }
    row.loading = false;
    row.loaded = true;
    if (!result || !result.success) { row.error = (result && result.error) || 'Could not load this model.'; return; }
    this._fillQuants(row, result.info);
  }

  _fillQuants(row, info) {
    row.meta = [
      info.paramsB ? info.paramsB.toFixed(1).replace(/\.0$/, '') + 'B' : null,
      info.maxContext ? (info.maxContext / 1024).toFixed(0) + 'K ctx' : null,
      info.architecture || null,
    ].filter(Boolean).join(' · ');
    row.empty = !info.variants.length;
    row.quants = info.variants.map((variant) => this._quant(info, variant));
  }

  _quant(info, variant) {
    const fit = variant.fit || {};
    const disabled = !!variant.sharded;
    return {
      key: variant.file || variant.repoId || variant.quant,
      badge: fit.badge || 'green',
      quant: variant.quant,
      quantTitle: QuantText.title(variant.quant),
      size: ByteFormatter.gb(variant.approxBytes),
      fit: disabled ? 'Multi-part: paste URL to use' : ((fit.label || '') + (fit.speedLabel ? ' · ' + fit.speedLabel : '')),
      disabled,
      run: () => this._pick(HfSearchPanel.override(info, variant)),
    };
  }

  static override(info, v) {
    const fit = v.fit || {};
    if (v.mlx) {
      return { mlx: true, repoId: v.repoId, runtimeId: 'mlx-lm', label: info.repoId, quant: v.quant, approxBytes: v.approxBytes, badge: fit.badge };
    }
    return { url: v.url, file: v.file, label: info.repoId, quant: v.quant, approxBytes: v.approxBytes, badge: fit.badge };
  }

  _pick(override) {
    this._wizard.state.override = override;
    const search = this._live();
    if (search) search.pick = this._pickEntries();
  }

  _pickEntries() {
    const chosen = this._wizard.state.override;
    if (!chosen) return [];
    return [{
      key: `${chosen.label}:${chosen.quant}`,
      badge: chosen.badge || 'green',
      label: chosen.label,
      quant: chosen.quant,
      quantTitle: QuantText.title(chosen.quant),
      size: ByteFormatter.gb(chosen.approxBytes),
      run: () => this._pick(null),
    }];
  }
}
