class MirrorDom {
  static NAMESPACES = { 1: 'http://www.w3.org/2000/svg', 2: 'http://www.w3.org/1998/Math/MathML' };
  static XLINK = 'http://www.w3.org/1999/xlink';

  constructor({ document, ids, policy, position }) {
    this._document = document;
    this._ids = ids;
    this._policy = policy;
    this._position = position;
    this._base = null;
    this._scrolls = [];
  }

  reset(snapshot) {
    this._ids.clear();
    this._scrolls = [];
    this._base = this._baseElement(snapshot.base);
    if (this._document.documentElement) this._document.removeChild(this._document.documentElement);
    this._ids.bind(this._document, snapshot.root.i);
    this._setChildren(this._document, snapshot.root.c || []);
    this._adopt(this._document, snapshot.root.ad || []);
    this._restoreScrolls(snapshot.sc);
  }

  apply(ops) {
    const detached = [];
    for (const op of ops) this._applyOne(op, detached);
    for (const node of detached) {
      if (!node.isConnected) this._ids.forgetTree(node);
    }
    this._restoreScrolls(null);
  }


  _applyOne(op, detached) {
    const node = this._ids.nodeOf(op.k === 'kids' ? op.p : op.i);
    if (!node) return;
    switch (op.k) {
      case 'kids': for (const removed of this._setChildren(node, op.c || [])) detached.push(removed); return;
      case 'attr': this._setAttribute(node, op.n, op.v); return;
      case 'text': node.data = String(op.v); return;
      case 'val': MirrorDom._setField(node, op); return;
      case 'css': this._setScriptedCss(node, op.v); return;
      case 'adopt': this._adopt(node, op.v || []); return;
      case 'shadow': this._attachShadow(node, op.sh); return;
      default: return;
    }
  }

  _setChildren(parent, list) {
    const wanted = list.map((entry) => (typeof entry === 'number' ? this._ids.nodeOf(entry) : this._build(entry))).filter(Boolean);
    const keep = new Set(wanted);
    const removed = [...parent.childNodes].filter((child) => this._ids.idOf(child) && !keep.has(child));
    for (const child of removed) parent.removeChild(child);
    let cursor = this._nextMirrored(parent.firstChild);
    for (const node of wanted) {
      if (node === cursor) cursor = this._nextMirrored(cursor.nextSibling);
      else this._insert(parent, node, cursor);
    }
    return removed;
  }

  _nextMirrored(node) {
    let next = node;
    while (next && !this._ids.idOf(next)) next = next.nextSibling;
    return next;
  }

  _insert(parent, node, before) {
    if (parent === this._document) this._giveBase(node);
    try { parent.insertBefore(node, before); } catch (_) {}
  }


  _build(data) {
    if (data.t === 3) return this._bound(this._document.createTextNode(String(data.v)), data.i);
    const element = this._createElement(data);
    if (!element) return null;
    this._bound(element, data.i);
    for (const name of Object.keys(data.a || {})) this._setAttribute(element, name, data.a[name]);
    this._setChildren(element, data.c || []);
    if (data.sh) this._attachShadow(element, data.sh);
    this._setState(element, data);
    return element;
  }

  _bound(node, id) {
    this._ids.bind(node, id);
    return node;
  }

  _createElement(data) {
    const tag = String(data.n);
    if (!this._policy.keepsElement(tag, (name) => (data.a || {})[name])) return null;
    const namespace = MirrorDom.NAMESPACES[data.ns];
    try { return namespace ? this._document.createElementNS(namespace, tag) : this._document.createElement(tag); } catch (_) { return null; }
  }

  _setAttribute(element, name, value) {
    const safe = value == null ? null : this._policy.attributeValue(element.localName, name, String(value), (key) => element.getAttribute(key));
    try {
      if (safe == null) element.removeAttribute(name);
      else if (name.startsWith('xlink:')) element.setAttributeNS(MirrorDom.XLINK, name, safe);
      else element.setAttribute(name, safe);
    } catch (_) {}
  }

  _attachShadow(host, shadow) {
    let root = host.shadowRoot;
    try { root = root || host.attachShadow({ mode: 'open' }); } catch (_) { return; }
    this._ids.bind(root, shadow.i);
    this._setChildren(root, shadow.c || []);
    this._adopt(root, shadow.ad || []);
  }

  _setState(element, data) {
    if (data.v != null || data.ck != null) MirrorDom._setField(element, data);
    if (data.css != null) this._setScriptedCss(element, data.css);
    if (data.bmp) this._paint(element, String(data.bmp));
    if (data.sc) this._scrolls.push(data.sc);
  }

  static _setField(element, state) {
    if (state.v != null && element.value !== String(state.v)) element.value = String(state.v);
    if (state.ck != null) element.checked = !!state.ck;
  }

  _setScriptedCss(style, css) {
    const own = [...style.childNodes].find((child) => !this._ids.idOf(child));
    if (own) own.data = String(css);
    else style.appendChild(this._document.createTextNode(String(css)));
  }

  _paint(canvas, dataUrl) {
    const image = this._document.createElement('img');
    image.onload = () => {
      const context = canvas.getContext && canvas.getContext('2d');
      if (context) context.drawImage(image, 0, 0, canvas.width, canvas.height);
    };
    image.src = dataUrl;
  }

  _adopt(root, texts) {
    try {
      root.adoptedStyleSheets = texts.map((text) => {
        const sheet = new (this._document.defaultView.CSSStyleSheet)();
        sheet.replaceSync(String(text));
        return sheet;
      });
    } catch (_) {}
  }


  _baseElement(href) {
    const base = this._document.createElement('base');
    base.setAttribute('href', String(href || ''));
    return base;
  }

  _giveBase(root) {
    if (this._base && root.nodeType === 1) root.insertBefore(this._base, root.firstChild);
  }

  _restoreScrolls(windowSpot) {
    const spots = this._scrolls.concat(windowSpot ? [windowSpot] : []);
    this._scrolls = [];
    for (const spot of spots) this._position.scrollTo(spot);
  }
}

if (typeof module !== 'undefined') module.exports = MirrorDom;
