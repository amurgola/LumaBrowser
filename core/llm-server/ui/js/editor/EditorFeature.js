export default class EditorFeature {
  static ID = '';

  attach(editor) {
    this.editor = editor;
  }

  detach() {}

  onChange(_text, _change, _before) {}

  onInput() {}

  onKey(_event) {
    return false;
  }

  onSelection(_how) {}

  onScroll() {}

  onBlur() {}

  onPress() {}

  onOutsidePress() {}

  onClipboard(_event, _cut) {
    return false;
  }

  onContext() {}

  isBusy() {
    return false;
  }

  holdsCursor() {
    return false;
  }

  stop() {}

  dismiss() {}

  contexts() {
    return [];
  }
}
