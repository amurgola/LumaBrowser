export default class MarkLayer {
  static MARKUP = '<div class="pe-marks" aria-hidden="true"></div>';

  constructor(layer, input) {
    this._layer = layer;
    this._input = input;
  }

  render(text, marks) {
    if (!marks.length) {
      if (this._layer.firstChild) this._layer.replaceChildren();
      return;
    }
    const ordered = [...marks].sort((a, b) => a.start - b.start);
    const doc = this._layer.ownerDocument;
    const fragment = doc.createDocumentFragment();
    let position = 0;
    for (const mark of ordered) {
      fragment.appendChild(doc.createTextNode(text.slice(position, mark.start)));
      const span = doc.createElement('span');
      span.className = mark.className;
      span.textContent = text.slice(mark.start, mark.end);
      fragment.appendChild(span);
      position = mark.end;
    }
    fragment.appendChild(doc.createTextNode(`${text.slice(position)}\n`));
    this._layer.replaceChildren(fragment);
    this.syncScroll();
  }

  syncScroll() {
    this._layer.scrollTop = this._input.scrollTop;
    this._layer.scrollLeft = this._input.scrollLeft;
  }
}
