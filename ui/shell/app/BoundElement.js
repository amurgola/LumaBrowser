import ResonantView from '../../../core/llm-server/ui/js/resonant/ResonantView.js';

export default class BoundElement {
  constructor(id, { doc = document } = {}) {
    this._id = id;
    this._doc = doc;
    this._view = null;
    this._host = null;
  }

  get el() {
    return this._doc.getElementById(this._id);
  }

  set(values) {
    const host = this.el;
    if (!host) return false;
    if (this._host !== host) {
      this._host = host;
      this._view = new ResonantView({ state: values }).mount(host);
      return true;
    }
    this._view.set(values).flush();
    return true;
  }
}
