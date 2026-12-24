import EditorFeature from '../EditorFeature.js';
import HistoryLabels from '../history/HistoryLabels.js';
import ResonantView from '../../resonant/ResonantView.js';

const GAP_PX = 8;
const EDGE_PX = 4;

export default class SelectionActions extends EditorFeature {
  static ID = 'selection';
  static HISTORY_FEATURE = 'history';
  static TOOL = 'rewrite';
  static REWRITE = { id: 'rewrite', label: 'Rewrite this', tool: 'rewrite', working: 'Writing three versions...' };
  static HISTORY = { id: 'history', label: 'Earlier versions' };
  static PHASE = { MENU: 'menu', WORKING: 'working', OPTIONS: 'options', NOTE: 'note', FAILED: 'failed' };
  static MARKUP = '<div class="pe-actions luma-rim" role="dialog" aria-label="Selection actions" hidden'
    + ' res-attr="{ hidden: !open, \'data-phase\': phase, style: place }" res-style="phase === \'working\' ? \'is-working\' : \'\'"'
    + ' res-onmousedown="res.keepFocus">'
    + '<div class="pe-actions-menu" res="actions" res-use="selectionAction" res-container></div>'
    + '<div class="pe-actions-status" res="status" role="status" aria-live="polite"></div>'
    + '<div class="pe-actions-options" res="options" res-use="selectionOption" res-container></div>'
    + '</div>';
  static TEMPLATES = {
    selectionAction: '<button type="button" class="pe-action" res-onclick="res.runAction"><span res-prop="label"></span></button>',
    selectionOption: '<button type="button" class="pe-option" res-onclick="res.chooseOption">'
      + '<span class="pe-option-note" res-prop="note"></span><span class="pe-option-text" res-prop="text"></span></button>',
  };

  attach(editor) {
    super.attach(editor);
    this._surface = editor.surface;
    this._range = null;
    this._lastSeen = '';
    this._request = null;
    this._choices = [];
    this._added = [];
    this._asked = 0;
    this._panel = editor.addPanel(SelectionActions.MARKUP);
    this._view = new ResonantView({
      templates: SelectionActions.TEMPLATES,
      state: { open: false, phase: SelectionActions.PHASE.MENU, place: '', actions: [], status: '', options: [] },
      handlers: {
        runAction: (action) => this._run(action),
        chooseOption: (option) => this._choose(option),
        keepFocus: (item, event) => event.preventDefault(),
      },
    }).mount(this._panel);
    this._askForAdded();
  }

  detach() {
    this._cancel();
    this._asked += 1;
  }

  onContext() {
    this._askForAdded();
  }

  onSelection() {
    if (!this.editor.isBusy()) this.follow();
  }

  onInput() {
    this.close();
  }

  onScroll() {
    this._place();
  }

  onOutsidePress() {
    this.close();
  }

  onKey(event) {
    if (event.key !== 'Escape' || !this.isOpen()) return false;
    event.preventDefault();
    this.close();
    return true;
  }

  dismiss() {
    this.close();
  }

  follow() {
    const { start, end } = this._surface.selection;
    const seen = `${start}:${end}`;
    if (seen === this._lastSeen) return;
    this._lastSeen = seen;
    const selected = this._surface.text.slice(start, end);
    if (!selected.trim()) { this.close(); return; }
    this._open({ start, end, selected });
  }

  isOpen() {
    return this._view.state.open;
  }

  close() {
    this._cancel();
    this._range = null;
    this._show({ open: false, phase: SelectionActions.PHASE.MENU });
  }

  _open(range) {
    this._cancel();
    this._range = range;
    const actions = this._available();
    this._show({ open: actions.length > 0, phase: SelectionActions.PHASE.MENU, actions, options: [], status: '' });
  }

  _available() {
    const versions = this._areaVersions(this._range.start, this._range.end);
    const rewrites = this.editor.offers(SelectionActions.TOOL) ? [SelectionActions.REWRITE, ...this._added] : [];
    return [...rewrites, ...(versions.length ? [SelectionActions.HISTORY] : [])].map((action) => ({ ...action }));
  }

  async _askForAdded() {
    const ask = this.editor.options.selectionActions;
    const asked = (this._asked += 1);
    if (typeof ask !== 'function' || !this.editor.offers(SelectionActions.TOOL)) { this._added = []; return; }
    let actions = [];
    try { actions = ((await ask(this.editor.context())) || {}).actions || []; } catch (_) {}
    if (asked !== this._asked) return;
    this._added = actions.map((action) => ({
      id: action.id, label: action.label, tool: SelectionActions.TOOL, working: action.working || `${action.label}...`, action: action.id,
    }));
  }

  _areaVersions(start, end) {
    const history = this.editor.feature(SelectionActions.HISTORY_FEATURE);
    return history ? history.areaVersions(start, end) : [];
  }

  async _run(action) {
    const range = this._range;
    if (!range) return;
    if (!action.tool) { this._showEarlierVersions(range); return; }
    const request = this._startRequest();
    this._show({ phase: SelectionActions.PHASE.WORKING, options: [], status: action.working });
    const value = this._surface.text;
    const args = { selected: range.selected, before: value.slice(0, range.start), after: value.slice(range.end) };
    if (action.action) args.action = action.action;
    try {
      const result = (await this.editor.runTool(action.tool, args, request.signal)) || {};
      if (this._request !== request) return;
      if (result.error) this._fail(result.error);
      else if (!(result.options || []).length && result.message) this._show({ phase: SelectionActions.PHASE.NOTE, status: result.message });
      else this._showOptions(this._rewriteOptions(range, action, result.options || [], result.notes || []));
    } catch (error) {
      if (this._request !== request) return;
      this._fail(error.message);
    } finally {
      if (this._request === request) this._request = null;
    }
  }

  _rewriteOptions(range, action, texts, notes) {
    return texts.map((text, index) => ({
      text, note: notes[index] || '', start: range.start, end: range.end, expected: range.selected, change: { source: 'rewrite', label: action.label },
    }));
  }

  _showEarlierVersions(range) {
    this._cancel();
    const now = this.editor.now();
    const value = this._surface.text;
    this._showOptions(this._areaVersions(range.start, range.end).map((version) => ({
      text: version.text,
      note: `Before ${HistoryLabels.title(version.entry)}, ${HistoryLabels.when(version.entry.at, now)}`,
      start: version.start,
      end: version.end,
      expected: value.slice(version.start, version.end),
      change: { source: 'restoreArea' },
    })));
  }

  _showOptions(options) {
    if (!options.length) { this._fail('No options came back. Try again.'); return; }
    this._choices = options;
    const rows = options.map((option, index) => ({ id: index + 1, text: option.text, note: option.note }));
    this._show({ phase: SelectionActions.PHASE.OPTIONS, options: rows, status: '' });
  }

  _fail(message) {
    this._show({ phase: SelectionActions.PHASE.FAILED, status: message });
  }

  _choose(row) {
    const option = this._choices[row.id - 1];
    this.close();
    if (!option || this._surface.text.slice(option.start, option.end) !== option.expected) return;
    this.editor.replace(option.start, option.end, option.text, option.change);
  }

  _startRequest() {
    this._cancel();
    this._request = new AbortController();
    return this._request;
  }

  _cancel() {
    if (this._request) this._request.abort();
    this._request = null;
  }

  _highestTop(host) {
    if (!host || !this.editor.liesOver()) return EDGE_PX;
    return EDGE_PX - host.getBoundingClientRect().top;
  }

  _show(values) {
    this._view.set(values).flush();
    this._place();
  }

  _place() {
    if (!this._range || !this.isOpen()) return;
    const panel = this._panel;
    const host = panel.offsetParent || panel.parentElement;
    const start = this._surface.pointAt(this._range.start);
    let top = start.top - panel.offsetHeight - GAP_PX;
    if (top < this._highestTop(host)) {
      const end = this._surface.pointAt(Math.max(this._range.start, this._range.end - 1));
      top = end.top + end.height + GAP_PX;
    }
    const widest = Math.max(EDGE_PX, (host ? host.clientWidth : 0) - panel.offsetWidth - EDGE_PX);
    const left = Math.min(Math.max(EDGE_PX, start.left), widest);
    this._view.set({ place: `top: ${Math.round(top)}px; left: ${Math.round(left)}px` }).flush();
  }
}
