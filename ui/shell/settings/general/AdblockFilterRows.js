import BoundSave from './BoundSave.js';
import FilterSelectorCheck from './FilterSelectorCheck.js';

export default class AdblockFilterRows {
  static LISTED_LINES = 8;

  static TEMPLATES = {
    adblockSkippedLine: '<div class="gs-row-help"><span res-prop="label"></span> <code res-prop="text"></code></div>',
  };

  static STATE = {
    annoyances: false,
    annoyancesBusy: false,
    filters: '',
    filtersChanged: false,
    filtersBusy: false,
    filtersNote: '',
    filtersFailed: false,
    skippedLines: [],
  };

  constructor({ feedback }) {
    this._feedback = feedback;
    this._view = null;
  }

  handlers() {
    return {
      saveAnnoyances: (_item, event) => this._saveAnnoyances(event.target),
      typeFilters: () => this._view.set({ filtersChanged: true, filtersNote: '', filtersFailed: false }),
      saveFilters: () => this._saveFilters(),
    };
  }

  attach(view) {
    this._view = view;
  }

  async load() {
    let settings = null;
    try { settings = await window.ipcBridge.invoke('core.adblocker.getFilterSettings'); } catch (_) {}
    if (!settings || !settings.success) return;
    const state = this._view.state;
    if (!state.annoyancesBusy) state.annoyances = settings.annoyances;
    if (state.filtersChanged || state.filtersBusy) return;
    state.filters = settings.userFilters;
    this._showResult('', settings.rejected);
  }

  async _saveAnnoyances(control) {
    const state = this._view.state;
    const wanted = state.annoyances;
    state.annoyancesBusy = true;
    await BoundSave.save({
      write: () => window.ipcBridge.invoke('core.adblocker.setBlockAnnoyances', wanted),
      revert: () => { state.annoyances = !wanted; },
      control,
      feedback: this._feedback,
    });
    state.annoyancesBusy = false;
  }

  async _saveFilters() {
    const state = this._view.state;
    const text = state.filters;
    this._view.set({ filtersBusy: true, filtersChanged: false });
    const reply = await AdblockFilterRows._store(text);
    state.filtersBusy = false;
    if (reply.success) this._showResult('Saved.', reply.rejected);
    else this._view.set({ filtersNote: reply.error, filtersFailed: true, filtersChanged: true });
  }

  static async _store(text) {
    try {
      return await window.ipcBridge.invoke('core.adblocker.setUserFilters', text, FilterSelectorCheck.invalidLines(text));
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  _showResult(lead, rejected) {
    const listed = rejected.slice(0, AdblockFilterRows.LISTED_LINES);
    const rest = rejected.length - listed.length;
    const lines = listed.map(({ line, text }) => ({ key: line, label: `Line ${line}`, text }));
    if (rest) lines.push({ key: 'rest', label: `and ${rest} more`, text: '' });
    this._view.set({
      filtersNote: [lead, AdblockFilterRows._skippedText(rejected.length)].filter(Boolean).join(' '),
      filtersFailed: false,
      skippedLines: lines,
    });
  }

  static _skippedText(count) {
    if (!count) return '';
    return count === 1 ? '1 line was not understood and is skipped:' : `${count} lines were not understood and are skipped:`;
  }
}
