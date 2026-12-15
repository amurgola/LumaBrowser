import ResonantView from '../resonant/ResonantView.js';
import ResonantTemplates from '../resonant/ResonantTemplates.js';

export default class ModelListController {
  static MARKUP = '<div class="ml-rows" res="rows" res-use="mlRow" res-container></div>';

  static INTERACTIVE = 'button, a, select, input, label';

  static RENAME_ACTS = Object.freeze({ begin: 'rename', save: 'rename-save', cancel: 'rename-cancel' });

  constructor(host, options = {}) {
    this._host = host;
    this._options = options;
    this._view = new ResonantView({
      markup: ModelListController.MARKUP,
      templates: ResonantTemplates.TEMPLATES,
      state: { rows: [] },
      handlers: this._handlers(),
    }).mount(host);
  }

  set(rows, opts) {
    const list = Array.isArray(rows) ? rows : [];
    if (!opts || opts.preserveExpanded !== false) this._carryOpen(list);
    this._view.set({ rows: list });
  }

  patchRow(key, patch) {
    const row = this.getRow(key);
    if (!row || !patch) return false;
    ModelListController._merge(row, patch);
    return true;
  }

  patchAll(fn) {
    this._rows().forEach((row, index) => {
      const patch = fn(row, index);
      if (patch) ModelListController._merge(row, patch);
    });
  }

  getRow(key) {
    return this._rows().find((row) => row.key === key) || null;
  }

  rowElement(key) {
    const quoted = String(key).replace(/["\\]/g, '\\$&');
    const head = this._host.querySelector(`[data-ml-key="${quoted}"]`);
    return head ? head.closest('.model-row') : null;
  }

  flush() {
    this._view.flush();
    return this;
  }

  settled() {
    return this._view.settled();
  }

  _rows() {
    return this._view.state.rows || [];
  }

  _handlers() {
    const acts = ModelListController.RENAME_ACTS;
    return {
      mltoggle: (row, event) => this._toggle(row, event),
      mlAction: (entry, event) => { if (entry && !entry.disabled) this._act(this.getRow(entry.target), entry.act, event, entry); },
      mlChange: (entry, event) => this._change(entry, event),
      mlRename: (row, event) => this._act(row, acts.begin, event, null),
      mlRenameSave: (row, event) => this._act(row, acts.save, event, null),
      mlRenameCancel: (row, event) => this._act(row, acts.cancel, event, null),
      mlRenameKey: (row, event) => {
        if (event.key !== 'Enter') return;
        event.preventDefault();
        this._act(row, acts.save, event, null);
      },
    };
  }

  _toggle(row, event) {
    const target = event && event.target;
    if (target && target.closest && target.closest(ModelListController.INTERACTIVE)) return;
    row.expanded = !row.expanded;
  }

  _act(row, act, event, entry) {
    if (typeof this._options.onAction === 'function') this._options.onAction(row, act, event, entry);
  }

  _change(entry, event) {
    if (typeof this._options.onChange === 'function') this._options.onChange(this.getRow(entry.target), entry, event);
  }

  static _merge(target, patch, whole = false) {
    for (const [field, value] of Object.entries(patch)) {
      const current = target[field];
      if (ModelListController._sameEntries(current, value)) value.forEach((entry, index) => ModelListController._merge(current[index], entry, true));
      else if (current !== value) target[field] = value;
    }
    if (whole) for (const field of Object.keys(target)) if (!(field in patch) && target[field] !== undefined) target[field] = undefined;
  }

  static _sameEntries(current, next) {
    if (!Array.isArray(current) || !Array.isArray(next) || current.length !== next.length) return false;
    return next.every((entry, index) => entry && typeof entry === 'object' && current[index]
      && typeof current[index] === 'object' && entry.key === current[index].key && entry.kind === current[index].kind);
  }

  _carryOpen(list) {
    const open = new Map(this._rows().filter((row) => row.expanded || row.renaming).map((row) => [row.key, row]));
    for (const row of list) {
      const was = row && open.get(row.key);
      if (!was) continue;
      if (was.expanded) row.expanded = true;
      if (was.renaming) Object.assign(row, { renaming: true, renameDraft: was.renameDraft });
    }
  }
}
