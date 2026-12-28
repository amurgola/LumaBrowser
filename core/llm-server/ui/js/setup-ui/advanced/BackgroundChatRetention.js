import ResonantView from '../../resonant/ResonantView.js';

export default class BackgroundChatRetention {
  static SAVE_FAILED = 'Could not save.';

  constructor({ api, doc = document }) {
    this._api = api;
    this._doc = doc;
    this._view = null;
  }

  wire() {
    const card = this._doc.getElementById('cardBackgroundChats');
    if (!card || this._view) return false;
    this._view = new ResonantView({ state: { hours: '', ready: false, status: '' }, handlers: { save: () => this.save() } }).mount(card);
    this.load();
    return true;
  }

  async load() {
    const reply = await this._call('getBackgroundRetention');
    if (reply && reply.success) this._view.set({ hours: reply.hours, ready: true });
  }

  async save() {
    const reply = await this._call('setBackgroundRetention', this._view.state.hours);
    if (!reply || !reply.success) { this._view.set({ status: BackgroundChatRetention.SAVE_FAILED }); return; }
    this._view.set({ hours: reply.hours, status: BackgroundChatRetention.savedText(reply.hours) });
  }

  settled() {
    return this._view ? this._view.settled() : Promise.resolve();
  }

  static savedText(hours) {
    if (!hours) return 'Saved. Background conversations are kept until you clear them.';
    return 'Saved. Cleared ' + hours + ' hour' + (hours === 1 ? '' : 's') + ' after their last message.';
  }

  async _call(method, ...args) {
    const conv = this._api && this._api.conv;
    if (!conv || typeof conv[method] !== 'function') return null;
    try { return await conv[method](...args); } catch (_) { return null; }
  }
}
