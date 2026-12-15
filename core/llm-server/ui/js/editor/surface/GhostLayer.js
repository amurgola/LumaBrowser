const ELLIPSIS = '...';
const WORD_END = /\S(?=\s)/g;

export default class GhostLayer {
  static MARKUP = '<div class="pe-mirror" aria-hidden="true">'
    + '<span class="pe-mirror-text" res="textBefore"></span>'
    + '<span class="pe-ghost" res="ghostText"></span>'
    + '<span class="pe-mirror-text" res="textAfter"></span>'
    + '</div>';

  constructor(resonant, mirror, input) {
    this._resonant = resonant;
    this._mirror = mirror;
    this._input = input;
    this._shownAt = -1;
    this._suggestion = '';
    resonant.add('textBefore', '');
    resonant.add('ghostText', '');
    resonant.add('textAfter', '');
  }

  show(text, cursor, suggestion) {
    const before = text.slice(0, cursor);
    const after = text.slice(cursor);
    const visible = after.trim() ? this._fitted(before, suggestion, after) : suggestion;
    this._resonant.textBefore = visible ? before : '';
    this._resonant.textAfter = visible ? after : '';
    this._resonant.ghostText = visible;
    this._suggestion = visible ? suggestion : '';
    this._shownAt = visible ? cursor : -1;
    setTimeout(() => this.syncScroll(), 0);
    return this.isShown();
  }

  hide() {
    if (!this.isShown()) return;
    this._resonant.ghostText = '';
    this._resonant.textBefore = '';
    this._resonant.textAfter = '';
    this._suggestion = '';
    this._shownAt = -1;
  }

  isShown() {
    return this._shownAt >= 0 && this._resonant.ghostText !== '';
  }

  suggestionAt(cursor) {
    return this.isShown() && cursor === this._shownAt ? this._suggestion : '';
  }

  syncScroll() {
    this._mirror.scrollTop = this._input.scrollTop;
    this._mirror.scrollLeft = this._input.scrollLeft;
  }

  _fitted(before, suggestion, after) {
    const [beforeSpan, afterSpan] = this._mirror.querySelectorAll('.pe-mirror-text');
    const ghostSpan = this._mirror.querySelector('.pe-ghost');
    beforeSpan.textContent = before;
    afterSpan.textContent = after;
    const room = GhostLayer._blankLinesBelow(after);
    const fits = (candidate) => { ghostSpan.textContent = candidate; return this._staysInRoom(beforeSpan, ghostSpan, room); };
    if (fits(suggestion)) return suggestion;
    const wordEnds = [...suggestion.matchAll(WORD_END)].map((match) => match.index + 1);
    let fitted = '';
    for (let low = 0, high = wordEnds.length - 1; low <= high;) {
      const middle = Math.floor((low + high) / 2);
      const candidate = `${suggestion.slice(0, wordEnds[middle])}${ELLIPSIS}`;
      if (fits(candidate)) { fitted = candidate; low = middle + 1; } else { high = middle - 1; }
    }
    ghostSpan.textContent = fitted;
    if (!fitted) { beforeSpan.textContent = ''; afterSpan.textContent = ''; }
    return fitted;
  }

  static _blankLinesBelow(after) {
    const lines = after.split('\n').slice(1);
    const firstWithText = lines.findIndex((line) => line.trim() !== '');
    return firstWithText < 0 ? lines.length : firstWithText;
  }

  _staysInRoom(beforeSpan, ghostSpan, blankLines) {
    const boxes = [...ghostSpan.getClientRects()];
    const lines = [...beforeSpan.getClientRects()];
    if (!boxes.length || !lines.length) return true;
    const cursorLine = lines[lines.length - 1];
    const lineHeight = parseFloat(this._mirror.ownerDocument.defaultView.getComputedStyle(this._mirror).lineHeight) || cursorLine.height;
    return boxes.every((box) => box.top < cursorLine.top + (blankLines + 0.5) * lineHeight);
  }
}
