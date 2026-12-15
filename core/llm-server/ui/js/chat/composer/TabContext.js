import ChatIcons from '../ChatIcons.js';
import ResonantView from '../../resonant/ResonantView.js';
import CaretMenu from '../../dom/CaretMenu.js';

export default class TabContext {
  static PICKER = '<div class="cm-gear-sec">Ask about an open tab</div>'
    + '<div class="cm-tabs-list"><div class="cm-tabs-empty" res="emptyText" res-display="emptyText"></div>'
    + '<div style="display:contents" res="tabRows" res-use="tabRow" res-container></div></div>';

  static ROW = '<button type="button" class="cm-gear-row cm-tabs-row" res-onclick="res.pickTab" '
    + 'res-attr="{ \'data-tab-id\': id, title: url, disabled: reading }">'
    + CaretMenu.iconSlot('cm-gear-ic')
    + '<span class="cm-tabs-text"><span class="cm-tabs-title" res-prop="name"></span><span class="cm-tabs-host" res-prop="host"></span></span>'
    + '<span class="cm-tabs-badge" res-display="last">Last viewed</span></button>';

  static SUGGEST_MS = 30 * 60 * 1000;

  constructor(ctx) {
    this._ctx = ctx;
    this._onDocClick = (e) => this._docClick(e);
    this._listening = false;
    this._view = null;
    this._suggestionReading = false;
  }

  available() {
    const pc = this._ctx.api && this._ctx.api.pageContext;
    return !!(pc && typeof pc.listTabs === 'function' && typeof pc.readTab === 'function');
  }

  watch() {
    if (!this.available()) return;
    this._listen();
    this.refreshSuggestion();
  }

  async list() {
    if (!this.available()) return [];
    try {
      const r = await this._ctx.api.pageContext.listTabs();
      return (r && Array.isArray(r.tabs)) ? r.tabs : [];
    } catch (_) {
      return [];
    }
  }

  toggle(btn) {
    const existing = this._ctx.root.querySelector('.cm-tabs-pop');
    this.close();
    if (!existing) this.open(btn);
  }

  close() {
    if (this._ctx.root) this._ctx.root.querySelectorAll('.cm-tabs-pop').forEach((e) => e.remove());
    if (this._view) this._view.unmount();
    this._view = null;
    document.removeEventListener('click', this._onDocClick);
  }

  async open(btn) {
    const composer = btn.closest('.cm-composer');
    if (!composer) return;
    this._ctx.popovers.closeAll();
    this._ctx.gear.close();
    const view = this._mountPicker(composer);
    setTimeout(() => document.addEventListener('click', this._onDocClick), 0);
    const tabs = await this.list();
    if (!view.isMounted) return;
    view.set({
      emptyText: tabs.length ? '' : 'No web pages are open.',
      tabRows: tabs.map((t, index) => TabContext._row(t, index === 0 && !!t.lastActivatedAt)),
    }).flush();
  }

  async attach(tab, row) {
    const { state } = this._ctx;
    if (state.attachments.some((f) => f.page && f.page.tabId === tab.id && f.page.url === tab.url)) { this._finish(); return; }
    if (row) { row.reading = true; row.host = 'Reading…'; this._view.flush(); }
    let r;
    try { r = await this._ctx.api.pageContext.readTab(tab.id); } catch (e) { r = { success: false, error: (e && e.message) || 'read failed' }; }
    state.tabSuggestSkip.add(TabContext._key(tab));
    if (state.tabSuggestion && TabContext._key(state.tabSuggestion) === TabContext._key(tab)) state.tabSuggestion = null;
    this._suggestionReading = false;
    const staged = (r && r.success !== false && typeof r.text === 'string')
      ? TabContext.pageAttachment(r, tab)
      : { kind: 'text', name: TabContext._cleanName(tab.title, tab.url), error: (r && r.error) || 'The page could not be read.' };
    this._ctx.attachments.add([staged]);
    this._finish();
  }

  async refreshSuggestion() {
    const { state } = this._ctx;
    const tabs = await this.list();
    const t = tabs[0];
    const fresh = t && t.lastActivatedAt && (Date.now() - t.lastActivatedAt) < TabContext.SUGGEST_MS;
    const next = fresh && !state.tabSuggestSkip.has(TabContext._key(t)) ? t : null;
    const prev = state.tabSuggestion;
    if ((prev && prev.id) === (next && next.id) && (prev && prev.url) === (next && next.url)) return;
    state.tabSuggestion = next;
    this._ctx.attachments.render();
  }

  acceptSuggestion() {
    const t = this._ctx.state.tabSuggestion;
    if (!t) return;
    this._suggestionReading = true;
    this._ctx.attachments.render();
    this.attach(t, null);
  }

  dismissSuggestion() {
    const { state } = this._ctx;
    if (!state.tabSuggestion) return;
    state.tabSuggestSkip.add(TabContext._key(state.tabSuggestion));
    state.tabSuggestion = null;
    this._ctx.attachments.render();
  }

  suggestionChip() {
    const t = this._ctx.state.tabSuggestion;
    return {
      key: 'suggest', kind: 'suggest', title: t.url, iconSrc: TabContext.faviconSrc(t.favicon), icon: ChatIcons.globe,
      name: this._suggestionReading ? 'Reading…' : 'Ask about ' + TabContext._cleanName(t.title, t.url),
    };
  }

  static faviconSrc(favicon) {
    return typeof favicon === 'string' && /^data:image\//.test(favicon) ? favicon : '';
  }

  static pageAttachment(r, tab) {
    const t = r.tab || tab;
    const host = TabContext.host(t.url);
    const body = ('URL: ' + t.url + '\n\n' + r.text).replace(/^```/gm, ' ```')
      + (r.truncated ? '\n\n[The page was longer; only the beginning is included.]' : '');
    return {
      kind: 'text',
      name: TabContext._cleanName(t.title, t.url),
      size: r.chars || r.text.length,
      text: body,
      language: 'markdown',
      truncated: !!r.truncated,
      source: host,
      page: { tabId: t.id, url: t.url, favicon: tab.favicon || null },
    };
  }

  static host(url) {
    try { return new URL(url).host || url; } catch (_) { return String(url || ''); }
  }

  static _cleanName(title, url) {
    const name = String(title || '').replace(/[[\]]/g, '').replace(/·/g, '-').trim();
    return name || TabContext.host(url);
  }

  static _key(t) {
    return t.id + '|' + t.url;
  }

  static _row(t, last) {
    return {
      key: String(t.id) + '|' + t.url, id: String(t.id), tab: t, name: TabContext._cleanName(t.title, t.url),
      host: TabContext.host(t.url), url: t.url,
      iconSrc: TabContext.faviconSrc(t.favicon), icon: ChatIcons.globe, last, reading: false,
    };
  }

  _mountPicker(composer) {
    const host = document.createElement('div');
    host.className = 'cm-tabs-pop';
    composer.appendChild(host);
    this._view = new ResonantView({
      markup: TabContext.PICKER,
      templates: { tabRow: TabContext.ROW },
      state: { emptyText: 'Loading tabs…', tabRows: [] },
      handlers: { pickTab: (row) => this.attach(row.tab, row) },
    }).mount(host);
    return this._view;
  }

  _finish() {
    this._suggestionReading = false;
    this.close();
    this._ctx.composer.focus();
  }

  _docClick(e) {
    const pop = this._ctx.root && this._ctx.root.querySelector('.cm-tabs-pop');
    if (!pop) { document.removeEventListener('click', this._onDocClick); return; }
    if (pop.contains(e.target) || (e.target.closest && e.target.closest('.cm-tabs-btn'))) return;
    this.close();
  }

  _listen() {
    if (this._listening) return;
    this._listening = true;
    window.addEventListener('focus', () => this.refreshSuggestion());
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') this.refreshSuggestion(); });
  }
}
