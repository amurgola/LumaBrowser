import EditorFeature from './EditorFeature.js';

export default class CursorHold extends EditorFeature {
  static ID = 'hold';

  constructor(isHeld) {
    super();
    this._isHeld = isHeld;
  }

  holdsCursor() {
    return !!this._isHeld(this.editor);
  }
}
