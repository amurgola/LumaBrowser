export default class MobileModelInfo {
  static MOBILE_QUERY = '(max-width: 760px)';
  static TITLE = 'Connection info';

  constructor({ api, win }) {
    this._api = api;
    this._win = win;
  }

  takesPill() {
    return this._win.matchMedia(MobileModelInfo.MOBILE_QUERY).matches;
  }

  show(modelLabel) {
    this._show(MobileModelInfo.message(modelLabel || 'Unknown', this._hostName()));
  }

  static message(model, host) {
    return 'Model: ' + model + '  ·  Host: ' + host
      + '.   The AI runs on the host; this device is a remote view, so the model is selected on the host.';
  }

  _hostName() {
    return (this._api && this._api.getHostName && this._api.getHostName()) || 'LumaBrowser';
  }

  _show(text) {
    const modal = this._win.LumaModal;
    if (modal && modal.alert) modal.alert(text, { title: MobileModelInfo.TITLE });
    else this._win.alert(text);
  }
}
