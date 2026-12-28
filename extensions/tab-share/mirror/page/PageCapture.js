class PageCapture {
  constructor({ view, ids, policy, serializer, journal, position }) {
    this._view = view;
    this._document = view.document;
    this._ids = ids;
    this._policy = policy;
    this._serializer = serializer;
    this._journal = journal;
    this._position = position;
  }

  sync({ snapshot = false } = {}) {
    const ops = this._journal.isStarted() ? this._journal.drain() : [];
    return {
      ops: ops.length ? JSON.stringify(ops) : '',
      snap: snapshot ? JSON.stringify(this._snapshot()) : '',
    };
  }

  locate({ i, ri, fx, fy, reveal = false }) {
    const element = this._elementOf(i);
    if (!element) return null;
    const spot = { ri, fx, fy };
    let point = this._position.pointAt(element, spot);
    if (point && reveal && !this._position.isInViewport(point)) point = this._revealed(element, spot);
    if (!point) return null;
    return { x: point.x / this._view.innerWidth, y: point.y / this._view.innerHeight, inside: this._position.isInViewport(point) };
  }

  scroll(spot) {
    this._position.scrollTo(spot);
  }

  setValue({ i, v }) {
    const element = this._elementOf(i);
    if (!element || !this._policy.isLocalControl(element.localName, element.type) || element.disabled) return false;
    element.value = v;
    element.dispatchEvent(new this._view.Event('input', { bubbles: true }));
    element.dispatchEvent(new this._view.Event('change', { bubbles: true }));
    return true;
  }

  _snapshot() {
    this._journal.start();
    return {
      base: this._document.baseURI,
      root: this._serializer.serialize(this._document),
      sc: this._position.scrollSpotOf(this._document),
    };
  }

  _revealed(element, spot) {
    element.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' });
    return this._position.pointAt(element, spot);
  }

  _elementOf(id) {
    const node = this._ids.nodeOf(id);
    return node && node.nodeType === 1 && node.isConnected ? node : null;
  }
}

if (typeof module !== 'undefined') module.exports = PageCapture;
