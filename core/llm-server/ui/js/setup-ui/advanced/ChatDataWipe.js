import Dialogs from '../../dialogs/Dialogs.js';
import ResonantView from '../../resonant/ResonantView.js';

export default class ChatDataWipe {
  static QUESTION = 'Delete ALL conversations and artifacts, including Dashboard widgets and scheduled tasks? This cannot be undone.';

  static RELOAD_DELAY_MS = 900;

  constructor({ api, doc = document, reload = () => window.location.reload() }) {
    this._api = api;
    this._doc = doc;
    this._reload = reload;
    this._view = null;
  }

  wire() {
    const card = this._doc.getElementById('cardChatData');
    if (!card || this._view) return false;
    this._view = new ResonantView({ state: { busy: false, status: '' }, handlers: { wipe: () => this.run() } }).mount(card);
    return true;
  }

  async run() {
    if (!(await Dialogs.confirm(ChatDataWipe.QUESTION))) return;
    this._view.set({ busy: true, status: 'Clearing...' });
    try {
      const r = await this._wipe();
      if (!r || !r.success) throw new Error((r && r.error) || 'wipe failed');
      this._view.set({ status: ChatDataWipe.doneText(r.deleted || {}) });
      setTimeout(() => { try { this._reload(); } catch (_) {} }, ChatDataWipe.RELOAD_DELAY_MS);
    } catch (err) {
      this._view.set({ busy: false, status: 'Failed: ' + (err && err.message ? err.message : String(err)) });
    }
  }

  settled() {
    return this._view ? this._view.settled() : Promise.resolve();
  }

  static doneText(deleted) {
    const convs = deleted.llm_conversations || 0;
    const arts = deleted.llm_artifacts || 0;
    return 'Deleted ' + convs + ' conversation' + (convs === 1 ? '' : 's') + ' and '
      + arts + ' artifact version' + (arts === 1 ? '' : 's') + '. Reloading...';
  }

  _wipe() {
    const conv = this._api && this._api.conv;
    return conv && typeof conv.wipeAll === 'function' ? conv.wipeAll() : Promise.resolve({ success: false, error: 'not available' });
  }
}
