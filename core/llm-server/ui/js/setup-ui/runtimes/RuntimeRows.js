import InstallProgress from '../InstallProgress.js';
import RuntimeRowModel from './RuntimeRowModel.js';

export default class RuntimeRows {
  constructor(store, onAction) {
    this._store = store;
    this._onAction = onAction;
    this._advice = {};
    this._ui = new Map();
    this._onRowChange = () => {};
  }

  attach(onRowChange) {
    this._onRowChange = onRowChange;
  }

  reset(advice) {
    this._advice = advice || {};
    for (const ui of this._ui.values()) Object.assign(ui, { busy: false, progress: null });
  }

  row(record) {
    const ui = this._uiOf(record.id);
    return RuntimeRowModel.row(record, {
      advice: this._advice[record.id] || null,
      update: this._store.update(record.id),
      progress: ui.progress,
      expanded: ui.expanded,
      busy: ui.busy,
    });
  }

  refresh(id) {
    const record = this._store.get(id);
    if (record) this._onRowChange(id, this.row(record));
  }

  setProgress(id, update) {
    const ui = this._uiOf(id);
    ui.progress = InstallProgress.next(ui.progress, update);
    this.refresh(id);
  }

  setBusy(id, busy) {
    this._uiOf(id).busy = busy;
    this.refresh(id);
  }

  applyEvent({ id, type, payload }) {
    const update = RuntimeRows.progressFor(type, payload);
    if (update) this.setProgress(id, update);
  }

  static progressFor(type, payload) {
    if (type === 'start') return { phase: 'Resolving release…', indeterminate: true };
    if (type === 'resolved') {
      const asset = payload && payload.asset;
      return { phase: `Downloading ${asset ? asset.name : ''}`, indeterminate: true };
    }
    if (type === 'download') {
      return { phase: 'Downloading…', received: payload && payload.received, total: payload && payload.total, indeterminate: !(payload && payload.total) };
    }
    if (type === 'extract') return { phase: payload && payload.phase === 'done' ? 'Verifying…' : 'Extracting…', indeterminate: true };
    if (type === 'finalize') return { phase: 'Installed', indeterminate: false, received: 1, total: 1 };
    if (type === 'error') {
      return { phase: `Error: ${(payload && payload.message) || 'install failed'}`, indeterminate: false, received: 0, total: 0 };
    }
    return null;
  }

  handlers() {
    return {
      runtimeToggle: (row) => {
        const ui = this._uiOf(row.id);
        ui.expanded = !ui.expanded;
        row.expanded = ui.expanded;
      },
      action: (entry) => this._onAction(entry.id, entry.runtimeId || null, entry.url || null),
    };
  }

  _uiOf(id) {
    if (!this._ui.has(id)) this._ui.set(id, { expanded: false, busy: false, progress: null });
    return this._ui.get(id);
  }
}
