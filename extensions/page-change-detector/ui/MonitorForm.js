import IntervalPicker from '../../ui-kit/ui/IntervalPicker.js';
import MonitorText from './MonitorText.js';

export default class MonitorForm {
  static DEFAULT_INTERVAL_MS = 300000;

  static NEW_LABEL = '+ New monitor';

  static STATE = {
    formOpen: false, newLabel: MonitorForm.NEW_LABEL, formTitle: 'New monitor', formName: '', formUrl: '', formJitter: '0',
    formWebhook: '', formNotifications: true, formNoRefresh: false, formError: '', submitLabel: 'Create', submitBusy: false,
  };

  constructor(invoke, onSaved) {
    this._invoke = invoke;
    this._onSaved = onSaved;
    this._view = null;
    this._root = null;
    this._editingId = null;
    this._interval = null;
  }

  handlers() {
    return {
      toggleForm: () => (this.isOpen() ? this.close() : this.open(null)),
      closeForm: () => this.close(),
      submitForm: () => (this._editingId ? this.save() : this.create()),
    };
  }

  attach(view, root) {
    this._view = view;
    this._root = root;
    this._mountInterval();
  }

  get editingId() {
    return this._editingId;
  }

  isOpen() {
    return !!(this._view && this._view.state.formOpen);
  }

  open(monitor) {
    this._editingId = monitor ? monitor.id : null;
    this._view.set({
      formOpen: true, newLabel: 'Cancel', formTitle: monitor ? 'Edit monitor' : 'New monitor', submitLabel: monitor ? 'Save' : 'Create',
      formError: '', ...MonitorForm._values(monitor),
    });
    if (this._interval) this._interval.set(monitor ? (monitor.check_interval_ms || MonitorForm.DEFAULT_INTERVAL_MS) : MonitorForm.DEFAULT_INTERVAL_MS);
    this._view.flush();
    this._focusName();
  }

  close() {
    this._editingId = null;
    this._view.set({ formOpen: false, newLabel: MonitorForm.NEW_LABEL, submitLabel: 'Create', submitBusy: false, formError: '' });
    this._view.flush();
  }

  closeIfEditing(id) {
    if (this._editingId === id) this.close();
  }

  setError(message) {
    this._view.set({ formError: message || '' });
  }

  read() {
    const state = this._view.state;
    return {
      name: String(state.formName || '').trim(),
      url: String(state.formUrl || '').trim(),
      checkIntervalMs: this._interval ? this._interval.get() : MonitorForm.DEFAULT_INTERVAL_MS,
      intervalJitterPercent: parseInt(state.formJitter, 10) || 0,
      webhookUrl: String(state.formWebhook || '').trim(),
      desktopNotifications: state.formNotifications === true,
      noRefreshRequired: state.formNoRefresh === true,
    };
  }

  async create() {
    const v = this.read();
    if (!v.name) return this.setError('Give the monitor a name.');
    if (!v.url) return this.setError('Enter the page URL to watch.');
    const payload = { ...v, url: v.url.startsWith('http') ? v.url : 'https://' + v.url, enabled: true };
    return this._submit('Creating...', () => this._invoke('create', payload), 'Could not create the monitor.', 'create');
  }

  async save() {
    const v = this.read();
    if (!v.name) return this.setError('Give the monitor a name.');
    const id = this._editingId;
    return this._submit('Saving...', () => this._invoke('update', id, { ...v, url: v.url || undefined }), 'Could not save the monitor.', 'save');
  }

  static _values(monitor) {
    return {
      formName: monitor ? (monitor.name || '') : '',
      formUrl: monitor ? (monitor.url || '') : '',
      formJitter: MonitorText.jitterChoice(monitor),
      formWebhook: monitor ? (monitor.webhook_url || '') : '',
      formNotifications: monitor ? !!monitor.desktop_notifications : true,
      formNoRefresh: monitor ? !!monitor.no_refresh_required : false,
    };
  }

  _mountInterval() {
    const mount = this._root ? this._root.querySelector('#pcd-bar-interval-mount') : null;
    if (!mount) return;
    this._interval = IntervalPicker.mount(mount, MonitorForm.DEFAULT_INTERVAL_MS, { id: 'pcd-bar-interval' });
  }

  _focusName() {
    const name = this._root ? this._root.querySelector('#pcd-bar-name') : null;
    if (name) name.focus();
  }

  async _submit(busyLabel, call, fallbackError, action) {
    this._view.set({ submitBusy: true, submitLabel: busyLabel });
    try {
      const result = await call();
      if (result.success) {
        this.close();
        await this._onSaved();
      } else {
        this.setError(result.error || fallbackError);
      }
    } catch (err) {
      console.error(`page-change-detector: ${action} failed:`, err);
      this.setError(fallbackError);
    } finally {
      this._view.set({ submitBusy: false });
      if (this.isOpen()) this._view.set({ submitLabel: this._editingId ? 'Save' : 'Create' });
    }
  }
}
