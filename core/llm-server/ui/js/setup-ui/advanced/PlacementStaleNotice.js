import UiTemplates from '../../templates/UiTemplates.js';
import PlacementItems from './PlacementItems.js';

export default class PlacementStaleNotice {
  static KEY = 'stale';
  static TITLE = 'Saved, not applied yet';
  static EXPLAIN = 'A model keeps its place until it next loads.';
  static BUTTON = 'Unload to apply';
  static BUTTON_TITLE = 'Unloads only these models. Each loads again, in its saved place, the next time it is used.';
  static SAVED_HINT = ' Running models keep their place until they reload (see the notice above the lanes).';

  constructor(view) {
    this._view = view;
  }

  entries() {
    return this._view.model.snapshot.stale || [];
  }

  notice() {
    const entries = this.entries();
    if (!entries.length) return null;
    return UiTemplates.notice({
      kind: 'warn',
      title: PlacementStaleNotice.TITLE,
      text: PlacementStaleNotice.EXPLAIN,
      list: entries.map((entry) => PlacementStaleNotice.describe(entry)),
      action: { label: PlacementStaleNotice.BUTTON, title: PlacementStaleNotice.BUTTON_TITLE, run: () => {} },
    }, { key: PlacementStaleNotice.KEY, cls: 'adv-stale', dismissible: false });
  }

  async reload(notice) {
    const api = this._view.placementApi();
    if (!api || typeof api.reloadStale !== 'function') return;
    notice.actionBusy = true;
    try {
      const reply = await api.reloadStale();
      await this._view.refreshSnapshot();
      this._view.status(PlacementStaleNotice.resultText(reply));
    } catch (e) {
      notice.actionBusy = false;
      this._view.status('Failed: ' + (e && e.message));
    }
  }

  static describe(entry) {
    const label = (PlacementItems.meta(entry.item) || { label: entry.item }).label;
    const target = entry.wantsRam ? 'in System RAM' : 'on ' + PlacementStaleNotice.cards(entry.wants);
    return label + ' is running on ' + PlacementStaleNotice.cards(entry.runningOn) + '. The saved layout puts it ' + target + '.';
  }

  static cards(indexes) {
    return (indexes || []).map((index) => 'GPU ' + index).join(' + ');
  }

  static resultText(reply) {
    if (!(reply && reply.success)) return 'Failed: ' + ((reply && reply.error) || 'unknown');
    const labels = (reply.stopped || []).map((item) => (PlacementItems.meta(item) || { label: item }).label);
    if (!labels.length) return 'Nothing was unloaded.';
    return 'Unloaded ' + labels.join(', ') + '. Each loads in its saved place on next use.';
  }
}
