import CopyButton from '../CopyButton.js';

export default class ApiPortSetting {
  static DEFAULT_PORT = 3000;

  static MAX_PORT = 65535;

  static STATE = {
    port: ApiPortSetting.DEFAULT_PORT,
    url: ApiPortSetting.urlFor(ApiPortSetting.DEFAULT_PORT),
    copyLabel: 'Copy',
    portProblem: '',
    suggestedPort: null,
    suggestedLabel: '',
  };

  constructor({ feedback, restartNotes }) {
    this._feedback = feedback;
    this._restartNotes = restartNotes;
    this._view = null;
    this.savedPort = ApiPortSetting.DEFAULT_PORT;
  }

  static urlFor(port) {
    return `http://localhost:${port}`;
  }

  handlers() {
    return {
      typePort: () => this.updateDisplay(),
      savePort: (_item, event) => this._save(event.target),
      useSuggestedPort: (_item, event) => this._useSuggestedPort(event.target),
      copyUrl: () => CopyButton.flash(this._view.state, 'copyLabel', this._view.state.url),
    };
  }

  attach(view) {
    this._view = view;
  }

  async load() {
    this.savedPort = await window.electronAPI.getApiPort();
    this._view.state.port = this.savedPort;
    this.updateDisplay();
    await this._loadStatus();
  }

  updateDisplay() {
    const state = this._view.state;
    state.url = ApiPortSetting.urlFor(state.port || this.savedPort);
  }

  async _loadStatus() {
    let status = null;
    if (typeof window.electronAPI.getApiStatus === 'function') {
      try { status = await window.electronAPI.getApiStatus(); } catch (_) { status = null; }
    }
    this.renderStatus(status);
  }

  renderStatus(status) {
    const problem = ApiPortSetting.problem(status);
    this._view.set({
      portProblem: problem ? problem.text : '',
      suggestedPort: problem ? problem.suggestedPort : null,
      suggestedLabel: problem && problem.suggestedPort ? `Use port ${problem.suggestedPort}` : '',
    });
  }

  static problem(status) {
    if (!status || !status.enabled || status.listening) return null;
    const port = status.port || status.configuredPort || ApiPortSetting.DEFAULT_PORT;
    const owner = status.conflict && status.conflict.owner ? ` by ${status.conflict.owner}` : ' by another program';
    const inUse = /EADDRINUSE|in use/i.test(status.error || '') || !!(status.conflict && status.conflict.kind !== 'unknown');
    const text = inUse
      ? `Not running: port ${port} is in use${owner}. Extension tabs, the Dashboard and the CLI need the local API server.`
      : `Not running: ${status.error || 'the local API server could not start'}.`;
    const suggestedPort = port < ApiPortSetting.MAX_PORT ? port + 1 : null;
    return { text, suggestedPort };
  }

  _useSuggestedPort(control) {
    const state = this._view.state;
    state.port = state.suggestedPort;
    this._save(control);
  }

  async _save(control) {
    const state = this._view.state;
    const result = await window.electronAPI.setApiPort(parseInt(state.port, 10));
    if (result.success) {
      this._restartNotes.show('portRestart');
      this.updateDisplay();
      this._feedback.markSaved(control, true);
    } else {
      this._feedback.markSaved(control, false, result.error || 'Invalid port');
      state.port = this.savedPort;
      this.updateDisplay();
    }
  }
}
