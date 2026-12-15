import ResonantView from '../../../../core/llm-server/ui/js/resonant/ResonantView.js';

export default class LiteConfirm {
  constructor({ modal }) {
    this._onOk = null;
    this._view = modal ? new ResonantView({
      state: { open: false, message: '' },
      handlers: { cancel: () => this.hide(), confirm: () => this._confirm() },
    }).mount(modal) : null;
  }

  isOpen() {
    return !!(this._view && this._view.state.open);
  }

  show(text, onOk) {
    if (!this._view) {
      Promise.resolve(window.confirm(text)).then((ok) => { if (ok) onOk(); });
      return;
    }
    this._onOk = onOk;
    this._view.set({ message: text, open: true }).flush();
  }

  hide() {
    this._onOk = null;
    if (this._view) this._view.set({ open: false }).flush();
  }

  _confirm() {
    const onOk = this._onOk;
    this.hide();
    if (onOk) onOk();
  }
}
