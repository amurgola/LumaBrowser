class MirrorNodeIds {
  constructor() {
    this._ids = new WeakMap();
    this._nodes = new Map();
    this._next = 1;
  }

  idOf(node) {
    return (node && this._ids.get(node)) || 0;
  }

  nodeOf(id) {
    return this._nodes.get(id) || null;
  }

  assign(node) {
    const known = this._ids.get(node);
    if (known) return known;
    const id = this._next++;
    this.bind(node, id);
    return id;
  }

  bind(node, id) {
    this._ids.set(node, id);
    this._nodes.set(id, node);
  }

  forgetTree(node) {
    const id = this._ids.get(node);
    if (id) this._ids.delete(node);
    if (id && this._nodes.get(id) === node) this._nodes.delete(id);
    if (node.shadowRoot) this.forgetTree(node.shadowRoot);
    for (const child of node.childNodes || []) this.forgetTree(child);
  }

  clear() {
    this._ids = new WeakMap();
    this._nodes.clear();
  }
}

if (typeof module !== 'undefined') module.exports = MirrorNodeIds;
