import ResonantView from '../../../../core/llm-server/ui/js/resonant/ResonantView.js';
import HubWidgetTemplates from './HubWidgetTemplates.js';
import WidgetDom from './WidgetDom.js';

export default class ThreadSnapshots {
  static SOURCES = { conversation: 'Read from the conversation', mail: 'Read from the mail' };
  static FALLBACK_SOURCE = 'Read from what its tab is showing';
  static READING = 'Reading the conversation...';

  constructor({ host, repaint, alive = () => true }) {
    this._host = host;
    this._repaint = repaint;
    this._alive = alive;
    this._shown = new Map();
  }

  has(threadId) {
    return this._shown.has(threadId);
  }

  toggle(threadId) {
    if (!this.has(threadId)) return this.read(threadId);
    this._shown.delete(threadId);
    this._repaint();
    return Promise.resolve();
  }

  async read(threadId) {
    this._shown.set(threadId, { loading: true });
    this._repaint();
    let shown;
    try {
      const { snapshot, reason } = (await this._host.call('snapshotThread', threadId, {})) || {};
      shown = snapshot && snapshot.text ? { text: snapshot.text, scope: snapshot.scope, takenAt: snapshot.takenAt } : { note: reason || 'There was nothing more to read.' };
    } catch (err) {
      shown = { note: (err && err.message) || String(err) };
    }
    if (!this._alive() || !this._shown.has(threadId)) return;
    this._shown.set(threadId, shown);
    this._repaint();
  }

  entries(threadId) {
    const shown = this._shown.get(threadId);
    if (!shown) return [];
    if (shown.loading) return [{ key: threadId, kind: 'note', from: '', text: ThreadSnapshots.READING }];
    if (shown.note) return [{ key: threadId, kind: 'note', from: '', text: shown.note }];
    const from = ThreadSnapshots.SOURCES[shown.scope] || ThreadSnapshots.FALLBACK_SOURCE;
    return [{ key: threadId, kind: 'text', from: `${from}, ${WidgetDom.relativeTime(shown.takenAt)}`, text: shown.text }];
  }

  element(threadId) {
    const snapshot = this.entries(threadId);
    if (!snapshot.length) return null;
    const holder = document.createElement('div');
    new ResonantView({
      markup: '<div res="snapshot" res-use="snapshot" res-use-by="kind"></div>',
      templates: HubWidgetTemplates.SNAPSHOT_TEMPLATES,
      state: { snapshot },
    }).mount(holder).flush();
    return holder;
  }
}
