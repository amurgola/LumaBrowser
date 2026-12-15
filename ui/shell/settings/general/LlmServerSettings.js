import ResonantView from '../../../../core/llm-server/ui/js/resonant/ResonantView.js';
import BoundSave from './BoundSave.js';

export default class LlmServerSettings {
  static CLEAR_RESET_MS = 1500;
  static CLEAR_LABEL = 'Clear traces';

  constructor({ feedback }) {
    this._feedback = feedback;
    this._host = document.getElementById('gsSecLocalModels');
    this._view = new ResonantView({
      state: { enabled: false, openOnLoad: false, trace: false, traceForced: false, clearing: false, clearLabel: LlmServerSettings.CLEAR_LABEL },
      handlers: {
        saveEnabled: (_item, event) => this._saveSwitch('enabled', 'core.llmServer.setEnabled', event.target),
        saveOpenOnLoad: (_item, event) => this._saveSwitch('openOnLoad', 'core.llmServer.setOpenTabOnLoad', event.target),
        saveTrace: (_item, event) => this._saveSwitch('trace', 'core.llmServer.setTraceCalls', event.target,
          (result) => { if (result && result.data) this.applyTraceStatus(result.data); }),
        clearTraces: () => this._clearTraces(),
      },
    });
  }

  install() {
    if (this._host) this._view.mount(this._host);
  }

  async load() {
    if (!this._view.isMounted) return;
    const state = this._view.state;
    try { state.enabled = !!(await window.ipcBridge.invoke('core.llmServer.getEnabled')); } catch (e) {}
    try { state.openOnLoad = !!(await window.ipcBridge.invoke('core.llmServer.getOpenTabOnLoad')); } catch (e) {}
    try { this.applyTraceStatus(await window.ipcBridge.invoke('core.llmServer.getTraceCalls')); } catch (e) {}
  }

  applyTraceStatus(st) {
    if (!st || !this._view.isMounted) return;
    this._view.set({ trace: !!st.enabled, traceForced: !!st.forced });
  }

  _saveSwitch(name, channel, control, saved = null) {
    const state = this._view.state;
    const value = state[name];
    return BoundSave.save({
      write: () => window.ipcBridge.invoke(channel, value),
      revert: () => { state[name] = !value; },
      control,
      feedback: this._feedback,
      saved,
    });
  }

  async _clearTraces() {
    const state = this._view.state;
    state.clearing = true;
    let cleared = false;
    try {
      const r = await window.ipcBridge.invoke('core.llmServer.clearTraces');
      cleared = !(r && r.success === false);
    } catch (e) {
      cleared = false;
    }
    state.clearLabel = cleared ? 'Cleared' : 'Could not clear';
    setTimeout(() => { state.clearLabel = LlmServerSettings.CLEAR_LABEL; state.clearing = false; }, LlmServerSettings.CLEAR_RESET_MS);
  }
}
