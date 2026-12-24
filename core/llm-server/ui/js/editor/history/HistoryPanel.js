import TextDiff from './TextDiff.js';
import HistoryLabels from './HistoryLabels.js';
import ResonantView from '../../resonant/ResonantView.js';
import UiParts from '../../templates/UiParts.js';

const CLOCK_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"'
  + ' stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v4h4"/><path d="M12 7v5l3 2"/></svg>';
const NOW = 'now';

export default class HistoryPanel {
  static BUTTON = '<button type="button" class="pe-rail-button pe-history-button" title="History" aria-label="History" hidden'
    + ` res-attr="{ hidden: !available }" res-onclick="res.toggle">${CLOCK_ICON}</button>`;
  static MARKUP = '<div class="pe-history" role="dialog" aria-label="History" hidden res-attr="{ hidden: !open }">'
    + '<div class="pe-history-head"><span class="pe-history-title">History</span>'
    + '<span class="pe-history-hint">Pick a point to see the text as it was</span></div>'
    + '<div class="pe-history-list" res="rows" res-use="historyRow" res-container></div>'
    + '<div class="pe-history-foot" hidden res-attr="{ hidden: !picking }">'
    + UiParts.button({ label: 'Restore this version', on: 'restore', tone: 'primary', cls: 'pe-history-restore' })
    + UiParts.button({ label: 'Back to now', on: 'backToNow', cls: 'pe-history-now' }) + '</div>'
    + '</div>';
  static ROW = '<button type="button" class="pe-history-row" res-style="picked ? \'is-picked\' : \'\'" res-onclick="res.pickVersion">'
    + '<span class="pe-history-row-top"><span class="pe-history-row-title" res-prop="title"></span>'
    + '<span class="pe-history-row-when" res-prop="when"></span></span>'
    + '<span class="pe-history-row-change"><del res-prop="removed"></del><ins res-prop="inserted"></ins>'
    + '<span class="pe-history-row-more" res-prop="more"></span></span></button>';

  constructor(elements, history, options) {
    this._history = history;
    this._options = options;
    this._picked = NOW;
    this._button = new ResonantView({
      state: { available: false },
      handlers: { toggle: () => (this.isOpen() ? this.close() : this.open()) },
    }).mount(elements.button);
    this._panel = new ResonantView({
      templates: { historyRow: HistoryPanel.ROW },
      state: { open: false, picking: false, rows: [] },
      handlers: {
        pickVersion: (row) => this._pick(row.key),
        restore: () => this._restorePicked(),
        backToNow: () => this._pick(NOW),
      },
    }).mount(elements.panel);
    this.refresh();
  }

  isOpen() {
    return this._panel.state.open;
  }

  isPreviewing() {
    return this._picked !== NOW;
  }

  open() {
    this._panel.set({ open: true });
    this._pick(NOW);
    this._renderRows();
  }

  close() {
    this._pick(NOW);
    this._panel.set({ open: false }).flush();
  }

  back() {
    if (this.isPreviewing()) { this._pick(NOW); return true; }
    if (this.isOpen()) { this.close(); return true; }
    return false;
  }

  refresh() {
    this._button.set({ available: this._history.entries().length > 0 }).flush();
    if (this.isOpen()) this._renderRows();
  }

  _renderRows() {
    const entries = this._history.entries();
    const now = this._options.now();
    const rows = [this._row(NOW, 'Now')];
    for (let index = entries.length - 1; index >= 0; index -= 1) {
      const entry = entries[index];
      const snippet = HistoryLabels.snippet(entry);
      rows.push({
        ...this._row(String(index), HistoryLabels.title(entry)), when: HistoryLabels.when(entry.at, now),
        removed: snippet.removed, inserted: snippet.inserted, more: snippet.more ? `+${snippet.more} more` : '',
      });
    }
    if (entries.length) rows.push(this._row('start', 'Where it started'));
    this._panel.set({ rows }).flush();
  }

  _row(key, title) {
    return { key, title, when: '', removed: '', inserted: '', more: '', picked: key === this._picked };
  }

  _pick(key) {
    this._picked = key;
    for (const row of this._panel.state.rows) row.picked = row.key === key;
    this._panel.set({ picking: key !== NOW }).flush();
    this._options.preview(key === NOW ? null : this._previewOf(this._versionText(key)));
  }

  _versionText(key) {
    return key === 'start' ? this._history.textBefore(0) : this._history.textBefore(Number(key) + 1);
  }

  _previewOf(text) {
    const segments = [];
    let position = 0;
    for (const hunk of TextDiff.hunks(text, this._history.text)) {
      segments.push({ text: text.slice(position, hunk.before) });
      segments.push({ text: hunk.removed, className: hunk.removed ? 'pe-changed' : 'pe-changed pe-changed-gap' });
      position = hunk.before + hunk.removed.length;
    }
    segments.push({ text: text.slice(position) });
    return segments;
  }

  _restorePicked() {
    if (!this.isPreviewing()) return;
    const text = this._versionText(this._picked);
    this.close();
    this._options.restore(text);
  }
}
