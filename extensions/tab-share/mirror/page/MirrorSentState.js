class MirrorSentState {
  constructor() {
    this._facets = new Map();
  }

  differs(node, facet, value) {
    const values = this._valuesOf(facet);
    const changed = !values.has(node) || values.get(node) !== value;
    values.set(node, value);
    return changed;
  }

  _valuesOf(facet) {
    if (!this._facets.has(facet)) this._facets.set(facet, new WeakMap());
    return this._facets.get(facet);
  }
}

if (typeof module !== 'undefined') module.exports = MirrorSentState;
