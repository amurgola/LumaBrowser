import ResonantView from '../../../../llm-server/ui/js/resonant/ResonantView.js';

export default class DashboardModal {
  static MARKUP = '<div class="db-overlay" res-display="open" res-onclick="res.overlayClick">'
    + '<div class="db-modal"><div class="db-modal-head"><h2 res="title"></h2>'
    + '<button class="db-ghost" type="button" res-onclick="res.close">Close</button></div>'
    + '<div class="db-modal-body" res-scope></div></div></div>';

  constructor(doc) {
    this._doc = doc;
    this._host = null;
    this._view = null;
    this._content = null;
  }

  open(title, content) {
    this._dropContent();
    this._draw({ title, open: true });
    this._content = content;
    content.mount(this._body());
  }

  close() {
    if (!this.isOpen()) return;
    this._draw({ open: false });
    this._dropContent();
  }

  isOpen() {
    return !!this._view && this._view.state.open === true;
  }

  _draw(values) {
    if (!this._view) this._view = this._buildView();
    this._view.set(values);
    this._view.flush();
  }

  _buildView() {
    this._host = this._doc.createElement('div');
    this._doc.body.appendChild(this._host);
    return new ResonantView({
      markup: DashboardModal.MARKUP,
      state: { open: false, title: '' },
      handlers: {
        close: () => this.close(),
        overlayClick: (item, event) => { if (event.target === event.currentTarget) this.close(); },
      },
    }).mount(this._host);
  }

  _body() {
    return this._host.querySelector('.db-modal-body');
  }

  _dropContent() {
    if (this._content && typeof this._content.unmount === 'function') this._content.unmount();
    this._content = null;
  }
}
