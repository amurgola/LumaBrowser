export default class TextSurface {
  mount(_handlers) {
    throw new Error(`${this.constructor.name} must implement mount(handlers)`);
  }

  destroy() {}

  get text() {
    throw new Error(`${this.constructor.name} must implement text`);
  }

  setText(_text) {
    throw new Error(`${this.constructor.name} must implement setText(text)`);
  }

  get selection() {
    throw new Error(`${this.constructor.name} must implement selection`);
  }

  select(_start, _end) {
    throw new Error(`${this.constructor.name} must implement select(start, end)`);
  }

  focus() {}

  hasFocus() {
    return false;
  }

  isComposing() {
    return false;
  }

  replace(_start, _end, _text) {
    throw new Error(`${this.constructor.name} must implement replace(start, end, text)`);
  }

  setReadOnly(_locked) {}

  setPlaceholder(_text) {}

  pointAt(_index) {
    return { left: 0, top: 0, height: 0 };
  }

  showGhost(_index, _suggestion) {
    return false;
  }

  hideGhost() {}

  isGhostShown() {
    return false;
  }

  ghostAt(_index) {
    return '';
  }

  setMarks(_marks) {}

  showPreview(_segments) {}
}
