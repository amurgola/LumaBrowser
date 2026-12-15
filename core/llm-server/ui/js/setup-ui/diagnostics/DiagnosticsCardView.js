import ResonantView from '../../resonant/ResonantView.js';
import CardHead from '../CardHead.js';
import SetupTemplates from '../SetupTemplates.js';

export default class DiagnosticsCardView {
  static ERROR = '<div class="luma-error" res="error" res-display="error"></div>';

  constructor(doc, { bodyId, pillId, markup, templates = {}, state = {}, handlers = {} }) {
    this._doc = doc;
    this._bodyId = bodyId;
    this._head = new CardHead(doc, pillId);
    this._options = { markup, templates, state, handlers };
    this._view = null;
  }

  loading() {
    this._mounted().set({ loading: true, error: '', ready: false });
  }

  fail(message) {
    this._mounted().set({ loading: false, error: String(message), ready: false });
  }

  show(pill, values) {
    this._head.pill(pill.text, pill.tone || '');
    this._mounted().set({ loading: false, error: '', ready: true, ...values });
  }

  hasContent() {
    return this._view !== null && this._view.state.loading !== true;
  }

  state() {
    return this._mounted().state;
  }

  settled() {
    this._head.flush();
    if (!this._view) return Promise.resolve();
    this._view.flush();
    return this._view.settled();
  }

  _mounted() {
    if (this._view) return this._view;
    const body = this._doc.getElementById(this._bodyId);
    body.className = '';
    const { markup, templates, state, handlers } = this._options;
    this._view = new ResonantView({
      markup: SetupTemplates.CARD_LOADING + DiagnosticsCardView.ERROR + markup,
      templates,
      state: { loading: false, error: '', ready: false, ...state },
      handlers,
    }).mount(body);
    return this._view;
  }
}
