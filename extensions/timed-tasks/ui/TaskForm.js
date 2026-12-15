import IntervalPicker from '../../ui-kit/ui/IntervalPicker.js';

export default class TaskForm {
  static DEFAULT_INTERVAL_MS = 3600000;

  static INTERVAL_ID = 'tt-bar-interval';

  static INITIAL_STATE = {
    formOpen: false, formTitle: 'New task', newLabel: '+ New task', submitLabel: 'Create', submitting: false, formError: '',
    draftName: '', draftPrompt: '', draftResponsePrompt: '', draftWebhook: '',
  };

  constructor(root, invoke, onSaved) {
    this._root = root;
    this._invoke = invoke;
    this._onSaved = onSaved;
    this._view = null;
    this._isOpen = false;
    this._editingId = null;
    this._interval = TaskForm._mountInterval(root);
  }

  get isOpen() { return this._isOpen; }

  get editingId() { return this._editingId; }

  attach(view) {
    this._view = view;
  }

  handlers() {
    return {
      toggleForm: () => (this._isOpen ? this.close() : this.open(null)),
      closeForm: () => this.close(),
      submitForm: () => this.submit(),
    };
  }

  open(task) {
    this._isOpen = true;
    this._editingId = task ? task.id : null;
    this._show({
      formOpen: true, newLabel: 'Cancel', formTitle: task ? 'Edit task' : 'New task', submitLabel: task ? 'Save' : 'Create',
      formError: '', ...TaskForm._drafts(task),
    });
    if (this._interval) this._interval.set(task ? (task.repeat_interval || TaskForm.DEFAULT_INTERVAL_MS) : TaskForm.DEFAULT_INTERVAL_MS);
    this._focusName();
  }

  close() {
    this._isOpen = false;
    this._editingId = null;
    this._show({ formOpen: false, newLabel: '+ New task', submitLabel: 'Create', submitting: false, formError: '' });
  }

  async submit() {
    const values = this._read();
    if (!values.name) return this._show({ formError: 'Give the task a name.' });
    if (!values.requestPrompt) return this._show({ formError: 'Describe what the AI should do each run.' });
    if (this._editingId) return this._send('Saving...', 'Could not save the task.', 'save',
      () => this._invoke('updateTask', this._editingId, values));
    return this._send('Creating...', 'Could not create the task.', 'create',
      () => this._invoke('createTask', { ...values, enabled: true }));
  }

  static _mountInterval(root) {
    const mount = root ? root.querySelector('#tt-bar-interval-mount') : null;
    return mount ? IntervalPicker.mount(mount, TaskForm.DEFAULT_INTERVAL_MS, { id: TaskForm.INTERVAL_ID }) : null;
  }

  static _drafts(task) {
    return {
      draftName: task ? (task.name || '') : '',
      draftPrompt: task ? (task.request_prompt || '') : '',
      draftResponsePrompt: task ? (task.response_prompt || '') : '',
      draftWebhook: task ? (task.webhook_url || '') : '',
    };
  }

  _show(values) {
    if (this._view) this._view.set(values).flush();
  }

  _focusName() {
    const name = this._root ? this._root.querySelector('#tt-bar-name') : null;
    if (name) name.focus();
  }

  _read() {
    const state = this._view ? this._view.state : TaskForm.INITIAL_STATE;
    const text = (value) => String(value || '').trim();
    return {
      name: text(state.draftName),
      requestPrompt: text(state.draftPrompt),
      responsePrompt: text(state.draftResponsePrompt),
      webhookUrl: text(state.draftWebhook),
      repeatInterval: this._interval ? this._interval.get() : TaskForm.DEFAULT_INTERVAL_MS,
    };
  }

  async _send(busyText, fallbackError, verb, call) {
    this._show({ submitting: true, submitLabel: busyText });
    try {
      const result = await call();
      if (result.success) {
        this.close();
        await this._onSaved();
      } else {
        this._show({ formError: result.error || fallbackError });
      }
    } catch (err) {
      console.error(`timed-tasks: ${verb} failed:`, err);
      this._show({ formError: fallbackError });
    } finally {
      this._show({ submitting: false, ...(this._isOpen ? { submitLabel: this._editingId ? 'Save' : 'Create' } : {}) });
    }
  }
}
