import ApiSecurityCard from './ApiSecurityCard.js';
import ApiServerBanner from './ApiServerBanner.js';
import DiagnosticsCache from './DiagnosticsCache.js';
import DiagnosticsPainter from './DiagnosticsPainter.js';

export default class DiagnosticsLoader {
  static CARDS = ['runtimes', 'models'];

  static NO_API = 'llmDiagAPI not exposed: the preload script failed to load.';

  constructor(ctx) {
    this._ctx = ctx;
    this._painted = false;
    this.painter = new DiagnosticsPainter(ctx.doc, ctx.cards.hostFixes);
    this._apiSecurity = new ApiSecurityCard(ctx.doc);
    this._apiServer = new ApiServerBanner(ctx.doc, ctx.api);
  }

  async load(opts) {
    const force = !!(opts && opts.force);
    this._paintCached();
    this._showSpinners();
    this._hostMeta(force);
    const api = this._ctx.api;
    if (!api) { this._failAll(DiagnosticsLoader.NO_API); return; }
    const res = await api.getDiagnostics({ force });
    if (!res || !res.success) { this._failAll((res && res.error) || 'Diagnostics request failed'); return; }
    this._paintFresh(res.data);
    await this._renderCards();
  }

  _paintCached() {
    if (this._painted) return;
    const cached = DiagnosticsCache.read(this._ctx.win.localStorage);
    if (!cached) return;
    try { this.painter.paint(cached); this._painted = true; } catch (_) { this._painted = false; }
  }

  _showSpinners() {
    this.painter.loading(this._painted);
    for (const card of this._cards()) card.showLoading();
  }

  _hostMeta(force) {
    if (force) this.painter.hostText('Re-probing host…');
    else if (!this._painted) this.painter.hostText('Probing host…');
  }

  _failAll(message) {
    this.painter.fail(message);
    for (const card of this._cards()) card.showError(message);
  }

  _cards() {
    return DiagnosticsLoader.CARDS.map((name) => this._ctx.cards[name]).filter(Boolean);
  }

  _paintFresh(data) {
    this.painter.paint(data);
    this._painted = true;
    DiagnosticsCache.write(data, this._ctx.win.localStorage);
    this._ctx.hostCaps.update(data);
  }

  async _renderCards() {
    const cards = this._ctx.cards;
    await cards.runtimes.render();
    if (cards.drivers) cards.drivers.render().catch(() => {});
    await cards.models.render();
    await cards.defaults.render();
    this._apiSecurity.render(this._ctx.api.apiSecurity).catch(() => {});
    this._apiServer.render().catch(() => {});
    cards.plan.refresh().catch(() => {});
  }
}
