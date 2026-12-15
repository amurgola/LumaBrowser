export default class EditorStatus {
  constructor(view) {
    this._view = view;
  }

  show(text) {
    this._write({ statusText: text, statusError: false });
  }

  error(text) {
    this._write({ statusText: text, statusError: true });
  }

  note(text) {
    this._write({ statusText: text });
  }

  _write(values) {
    this._view.set(values).flush();
  }
}
