import CastFaces from './CastFaces.js';
import ResonantView from '../../../core/llm-server/ui/js/resonant/ResonantView.js';
import RoleplayTemplates from './RoleplayTemplates.js';
import UiParts from '../../../core/llm-server/ui/js/templates/UiParts.js';

export default class TurnExtrasView {
  static HOST_CLASS = 'rp-turn-extras';

  static CANCEL_TITLE = 'Stop the current image and the remaining image stages for this turn';
  static WORKING_TITLE = 'The story memory, cast and scene are being updated from this reply. A new reply waits for this to finish.';

  static MARKUP = '<div class="rp-scene-loading" res-display="loading && !imageSrc" res-style="stageSrc ? \'has-stage\' : \'\'">'
    + '<div class="rp-scene-stage-wrap"><img alt="" res-display="stageSrc" res-attr="{ src: stageSrc || null }"></div>'
    + UiParts.spinner({ large: true, cls: 'rp-scene-spin' })
    + '<span class="rp-scene-loading-t" res="loadingLabel"></span>'
    + `<button type="button" class="rp-scene-cancel" title="${TurnExtrasView.CANCEL_TITLE}" res-onclick="res.cancelImage" `
    + 'res-attr="{ disabled: canceling }">Cancel image</button></div>'
    + '<div class="rp-scene-img" res-display="imageSrc"><img res-attr="{ src: imageSrc || null }"></div>'
    + '<div class="rp-activity" res-display="activity.shown" res-style="activity.status ? \'is-\' + activity.status : \'\'" res-attr="{ title: activity.title || null }">'
    + '<span class="rp-activity-spin-slot" res-display="activity.working">' + UiParts.spinner({ cls: 'rp-activity-spin' }) + '</span>'
    + '<span class="rp-activity-t" res-display="!activity.listed" res="activity.text"></span>'
    + '<details res-display="activity.listed"><summary res="activity.summary"></summary>'
    + '<ul class="rp-activity-list" res="changes" res-use="activityChange" res-container></ul></details></div>'
    + '<div class="rp-img-actions">'
    + RoleplayTemplates.turnButton({ label: '↻ Image', on: 'regenerate', title: 'Regenerate this turn’s image' })
    + RoleplayTemplates.removeButton('remove', 'Remove this response')
    + '</div>';

  static CHANGE = '<li res-prop="text" res-attr="{ \'data-kind\': kind }"></li>';

  static _views = new WeakMap();

  static on(asst, actions) {
    const host = asst.querySelector(':scope > .' + TurnExtrasView.HOST_CLASS);
    const known = host && TurnExtrasView._views.get(host);
    if (known) return known;
    const view = new TurnExtrasView(actions).mount(TurnExtrasView._host(asst));
    TurnExtrasView._views.set(view._host, view);
    return view;
  }

  static of(asst) {
    const host = asst && asst.querySelector(':scope > .' + TurnExtrasView.HOST_CLASS);
    return (host && TurnExtrasView._views.get(host)) || null;
  }

  constructor(actions) {
    this._actions = actions || {};
    this._host = null;
    this._view = new ResonantView({
      markup: TurnExtrasView.MARKUP,
      templates: { activityChange: TurnExtrasView.CHANGE },
      state: { loading: false, loadingLabel: '', stageSrc: '', canceling: false, imageSrc: '', activity: TurnExtrasView._activity(null), changes: [] },
      handlers: {
        cancelImage: () => this._cancel(),
        regenerate: (_item, event) => this._act('regenerate', event),
        remove: (_item, event) => this._act('remove', event),
      },
    });
  }

  mount(host) {
    this._host = host;
    this._view.mount(host);
    return this;
  }

  get hasImage() {
    return !!this._view.state.imageSrc;
  }

  showLoading(label) {
    if (this.hasImage) return this;
    const state = this._view.state;
    if (label) state.loadingLabel = label;
    else if (!state.loading) state.loadingLabel = 'Generating image…';
    if (!state.loading) { state.canceling = false; state.stageSrc = ''; }
    state.loading = true;
    return this._draw();
  }

  showStage(b64, mime) {
    if (this.hasImage || !b64) return this;
    this.showLoading(null);
    this._view.state.stageSrc = CastFaces.dataUrl({ b64, mime });
    return this._draw();
  }

  clearLoading() {
    Object.assign(this._view.state, { loading: false, stageSrc: '', canceling: false });
    return this._draw();
  }

  showImage(image) {
    if (!image || !image.b64) return this;
    Object.assign(this._view.state, { loading: false, stageSrc: '', canceling: false, imageSrc: CastFaces.dataUrl(image) });
    return this._draw();
  }

  showActivity(activity) {
    this._view.set({ activity: TurnExtrasView._activity(activity), changes: TurnExtrasView._changes(activity) });
    return this._draw();
  }

  _draw() {
    this._view.flush();
    return this;
  }

  _cancel() {
    Object.assign(this._view.state, { canceling: true, loadingLabel: 'Canceling image…' });
    this._draw();
    if (this._actions.cancelImage) this._actions.cancelImage();
  }

  _act(name, event) {
    if (event) event.preventDefault();
    if (this._actions[name]) this._actions[name]();
  }

  static _activity(activity) {
    const status = (activity && activity.status) || '';
    const changes = (activity && Array.isArray(activity.changes)) ? activity.changes : [];
    const listed = status === 'done';
    const count = changes.length;
    return {
      shown: !!status && !(listed && !count),
      status,
      working: status === 'working',
      listed,
      title: status === 'working' ? TurnExtrasView.WORKING_TITLE : '',
      text: TurnExtrasView._activityText(status, activity),
      summary: listed ? 'World updated: ' + count + (count === 1 ? ' change' : ' changes') : '',
    };
  }

  static _activityText(status, activity) {
    const label = (activity && activity.label) || '';
    if (status === 'working') return 'Updating the world: ' + (label || 'working…');
    if (status === 'failed') return label || 'The world could not be updated for this reply.';
    if (status === 'stopped') return label || 'Stopped.';
    return '';
  }

  static _changes(activity) {
    const changes = (activity && Array.isArray(activity.changes)) ? activity.changes : [];
    return changes.map((change, index) => ({ key: 'c' + index, kind: change.kind || 'event', text: change.text }));
  }

  static _host(asst) {
    const host = asst.ownerDocument.createElement('div');
    host.className = TurnExtrasView.HOST_CLASS;
    asst.appendChild(host);
    return host;
  }
}
