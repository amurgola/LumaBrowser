export default class DeleteArming {
  static CONFIRM_MS = 3000;

  constructor({ onChange, ms = DeleteArming.CONFIRM_MS }) {
    this._onChange = onChange;
    this._ms = ms;
    this._armed = null;
    this._timer = null;
  }

  isArmed(id) {
    return this._armed === id;
  }

  confirm(id) {
    if (this._armed === id) {
      this._disarm();
      return true;
    }
    this._armed = id;
    if (this._timer) clearTimeout(this._timer);
    this._timer = setTimeout(() => this._expire(id), this._ms);
    this._onChange();
    return false;
  }

  _expire(id) {
    if (this._armed !== id) return;
    this._disarm();
    this._onChange();
  }

  _disarm() {
    this._armed = null;
    if (this._timer) clearTimeout(this._timer);
    this._timer = null;
  }
}
