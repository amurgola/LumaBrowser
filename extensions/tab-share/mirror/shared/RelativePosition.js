class RelativePosition {
  static PROBE_Y = 1;
  static OUT_OF_FLOW = new Set(['fixed', 'sticky']);

  constructor({ view, ids }) {
    this._view = view;
    this._document = view.document;
    this._ids = ids;
  }


  spotIn(element, clientX, clientY) {
    const boxes = [...element.getClientRects()];
    const index = Math.max(0, boxes.findIndex((box) => RelativePosition._contains(box, clientX, clientY)));
    const box = boxes[index] || element.getBoundingClientRect();
    return {
      ri: index,
      fx: RelativePosition._fraction(clientX - box.left, box.width),
      fy: RelativePosition._fraction(clientY - box.top, box.height),
    };
  }

  pointAt(element, spot) {
    const boxes = element.getClientRects();
    const box = boxes[Math.min(spot.ri || 0, boxes.length - 1)] || null;
    if (!box || (!box.width && !box.height)) return null;
    return { x: box.left + spot.fx * box.width, y: box.top + spot.fy * box.height };
  }

  isInViewport(point) {
    return point.x >= 0 && point.y >= 0 && point.x < this._view.innerWidth && point.y < this._view.innerHeight;
  }


  scrollSpotOf(target) {
    if (target === this._document || target === this._document.scrollingElement) return this._windowSpot();
    const id = this._ids.idOf(target);
    return id ? RelativePosition._elementSpot(id, target) : null;
  }

  scrollTo(spot) {
    if (!spot) return;
    if (spot.i) this._scrollElement(spot);
    else this._scrollWindow(spot);
  }

  _windowSpot() {
    const top = this._view.scrollY;
    if (top <= 0) return { i: 0, e: 'top' };
    if (top >= this._maxWindowScroll() - 1) return { i: 0, e: 'bottom' };
    const anchor = this._anchorAtTop();
    if (!anchor) return { i: 0, r: top / Math.max(1, this._maxWindowScroll()) };
    const box = anchor.getBoundingClientRect();
    return { i: 0, a: this._ids.idOf(anchor), f: RelativePosition._fraction(RelativePosition.PROBE_Y - box.top, box.height) };
  }

  _anchorAtTop() {
    const stack = this._document.elementsFromPoint(this._view.innerWidth / 2, RelativePosition.PROBE_Y);
    return stack.find((element) => this._ids.idOf(element) && this._scrollsWithPage(element)) || null;
  }

  _scrollsWithPage(element) {
    for (let node = element; node && node.nodeType === 1; node = node.parentElement) {
      if (RelativePosition.OUT_OF_FLOW.has(this._view.getComputedStyle(node).position)) return false;
    }
    return true;
  }

  _scrollWindow(spot) {
    this._view.scrollTo({ top: this._windowTopFor(spot), behavior: 'instant' });
  }

  _windowTopFor(spot) {
    if (spot.e === 'top') return 0;
    if (spot.e === 'bottom') return this._maxWindowScroll();
    const anchor = spot.a ? this._ids.nodeOf(spot.a) : null;
    if (!anchor || !anchor.isConnected) return (spot.r || 0) * this._maxWindowScroll();
    const box = anchor.getBoundingClientRect();
    return this._view.scrollY + box.top + (spot.f || 0) * box.height - RelativePosition.PROBE_Y;
  }

  _maxWindowScroll() {
    const scroller = this._document.scrollingElement || this._document.documentElement;
    return Math.max(0, scroller.scrollHeight - this._view.innerHeight);
  }

  _scrollElement(spot) {
    const element = this._ids.nodeOf(spot.i);
    if (!element || !element.isConnected) return;
    element.scrollTo({
      top: (spot.r || 0) * (element.scrollHeight - element.clientHeight),
      left: (spot.q || 0) * (element.scrollWidth - element.clientWidth),
      behavior: 'instant',
    });
  }

  static _elementSpot(id, element) {
    return {
      i: id,
      r: RelativePosition._fraction(element.scrollTop, element.scrollHeight - element.clientHeight),
      q: RelativePosition._fraction(element.scrollLeft, element.scrollWidth - element.clientWidth),
    };
  }

  static _contains(box, x, y) {
    return x >= box.left && x <= box.right && y >= box.top && y <= box.bottom;
  }

  static _fraction(part, whole) {
    if (!(whole > 0)) return 0;
    return Math.min(1, Math.max(0, part / whole));
  }
}

if (typeof module !== 'undefined') module.exports = RelativePosition;
