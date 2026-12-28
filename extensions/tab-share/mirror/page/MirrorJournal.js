class MirrorJournal {
  static OBSERVED = { childList: true, subtree: true, attributes: true, characterData: true };
  static FIELDS = 'input,textarea,select';
  static SCROLL = { capture: true, passive: true };

  constructor({ document, ids, serializer, position, sent, Observer }) {
    this._document = document;
    this._ids = ids;
    this._serializer = serializer;
    this._position = position;
    this._sent = sent;
    this._observer = new Observer((records) => { for (const record of records) this._records.push(record); });
    this._onScroll = (event) => this._scrolled.add(event.target);
    this._records = [];
    this._roots = new Set();
    this._shadowless = new Set();
    this._scrolled = new Set();
  }

  isStarted() {
    return this._roots.size > 0;
  }

  start() {
    if (!this.isStarted()) this.watchRoot(this._document);
  }

  stop() {
    this._observer.disconnect();
    for (const root of this._roots) root.removeEventListener('scroll', this._onScroll, MirrorJournal.SCROLL);
    this._roots.clear();
    this._shadowless.clear();
    this._scrolled.clear();
    this._records = [];
  }

  watchRoot(root) {
    if (this._roots.has(root)) return;
    this._roots.add(root);
    this._observer.observe(root, MirrorJournal.OBSERVED);
    root.addEventListener('scroll', this._onScroll, MirrorJournal.SCROLL);
  }

  watchShadowless(element) {
    this._shadowless.add(element);
  }

  drain() {
    const changes = this._collectChanges();
    const ops = [
      ...this._childOps(changes.parents),
      ...this._attributeOps(changes.attributes),
      ...this._textOps(changes.texts),
      ...this._shadowOps(),
      ...this._styleOps(),
      ...this._fieldOps(),
      ...this._scrollOps(),
      ...this._focusOps(),
    ];
    this._forgetRemoved(changes.removed);
    return ops;
  }


  _collectChanges() {
    const records = this._records.concat(this._observer.takeRecords());
    this._records = [];
    const changes = { parents: new Set(), attributes: new Map(), texts: new Set(), removed: [] };
    for (const record of records) MirrorJournal._sort(record, changes);
    return changes;
  }

  static _sort(record, changes) {
    if (record.type === 'childList') {
      changes.parents.add(record.target);
      for (const node of record.removedNodes) changes.removed.push(node);
    } else if (record.type === 'attributes') {
      if (!changes.attributes.has(record.target)) changes.attributes.set(record.target, new Set());
      changes.attributes.get(record.target).add(record.attributeName);
    } else {
      changes.texts.add(record.target);
    }
  }

  _isMirrored(node) {
    return !!this._ids.idOf(node) && node.isConnected;
  }

  _childOps(parents) {
    const ops = [];
    for (const parent of parents) {
      if (this._isMirrored(parent)) ops.push({ k: 'kids', p: this._ids.idOf(parent), c: this._childList(parent) });
    }
    return ops;
  }

  _childList(parent) {
    const list = [];
    for (const child of parent.childNodes) {
      const entry = this._ids.idOf(child) || this._serializer.serialize(child);
      if (entry) list.push(entry);
    }
    return list;
  }

  _attributeOps(attributes) {
    const ops = [];
    for (const [element, names] of attributes) {
      if (!this._isMirrored(element)) continue;
      for (const name of names) ops.push(this._serializer.attributeOp(element, name));
    }
    return ops;
  }

  _textOps(texts) {
    const ops = [];
    for (const text of texts) {
      if (this._isMirrored(text)) ops.push({ k: 'text', i: this._ids.idOf(text), v: text.data });
    }
    return ops;
  }

  _forgetRemoved(removed) {
    for (const node of removed) {
      if (!node.isConnected) this._ids.forgetTree(node);
    }
  }


  _shadowOps() {
    const ops = [];
    for (const element of [...this._shadowless]) {
      if (element.isConnected && !element.shadowRoot) continue;
      this._shadowless.delete(element);
      if (this._isMirrored(element)) ops.push({ k: 'shadow', i: this._ids.idOf(element), sh: this._serializer.shadow(element) });
    }
    return ops;
  }

  _styleOps() {
    const ops = [];
    for (const root of this._liveRoots()) {
      for (const style of root.querySelectorAll('style')) this._pushScriptedCss(ops, style);
      const adopted = this._serializer.adoptedChange(root);
      if (adopted) ops.push({ k: 'adopt', i: this._ids.idOf(root), v: adopted });
    }
    return ops;
  }

  _pushScriptedCss(ops, style) {
    const css = this._ids.idOf(style) ? this._serializer.cssChange(style) : null;
    if (css != null) ops.push({ k: 'css', i: this._ids.idOf(style), v: css });
  }

  _fieldOps() {
    const ops = [];
    for (const root of this._liveRoots()) {
      for (const field of root.querySelectorAll(MirrorJournal.FIELDS)) {
        const change = this._ids.idOf(field) ? this._serializer.fieldChange(field) : null;
        if (change) ops.push({ k: 'val', i: this._ids.idOf(field), ...change });
      }
    }
    return ops;
  }

  _scrollOps() {
    const ops = [];
    for (const target of this._scrolled) {
      const spot = target.isConnected ? this._position.scrollSpotOf(target) : null;
      if (spot) ops.push({ k: 'scroll', s: spot });
    }
    this._scrolled.clear();
    return ops;
  }

  _focusOps() {
    const id = this._ids.idOf(this._focusedElement());
    return this._sent.differs(this._document, 'focus', id) ? [{ k: 'focus', i: id }] : [];
  }

  _focusedElement() {
    let element = this._document.activeElement;
    while (element && element.shadowRoot && element.shadowRoot.activeElement) element = element.shadowRoot.activeElement;
    return element && element !== this._document.body ? element : null;
  }

  _liveRoots() {
    for (const root of [...this._roots]) {
      if (root !== this._document && !root.isConnected) this._dropRoot(root);
    }
    return [...this._roots];
  }

  _dropRoot(root) {
    this._roots.delete(root);
    root.removeEventListener('scroll', this._onScroll, MirrorJournal.SCROLL);
  }
}

if (typeof module !== 'undefined') module.exports = MirrorJournal;
