class MirrorSerializer {
  static NAMESPACES = { 'http://www.w3.org/2000/svg': 1, 'http://www.w3.org/1998/Math/MathML': 2 };
  static FIELD_TAGS = new Set(['input', 'textarea', 'select']);
  static CHECKABLE = new Set(['checkbox', 'radio']);
  static MAX_CANVAS_PIXELS = 4000000;
  static CANVAS_FORMAT = 'image/webp';
  static CANVAS_QUALITY = 0.8;

  constructor({ ids, policy, sent, position, onShadowRoot, onShadowless }) {
    this._ids = ids;
    this._policy = policy;
    this._sent = sent;
    this._position = position;
    this._onShadowRoot = onShadowRoot || (() => {});
    this._onShadowless = onShadowless || (() => {});
  }

  serialize(node) {
    if (node.nodeType === 1) return this._element(node);
    if (node.nodeType === 3) return { i: this._ids.assign(node), t: 3, v: node.data };
    if (node.nodeType === 9) return { t: 9, ...this._tree(node) };
    return null;
  }

  shadow(element) {
    this._onShadowRoot(element.shadowRoot);
    return this._tree(element.shadowRoot);
  }

  attributeOp(element, name) {
    const value = element.hasAttribute(name)
      ? this._policy.attributeValue(element.localName, name, element.getAttribute(name), (key) => element.getAttribute(key))
      : null;
    return { k: 'attr', i: this._ids.idOf(element), n: name, v: value };
  }


  fieldChange(element) {
    const state = this._fieldState(element);
    return this._sent.differs(element, 'field', `${state.ck}:${state.v}`) ? state : null;
  }

  cssChange(style) {
    const rules = MirrorSerializer._scriptedRules(style);
    return this._sent.differs(style, 'rules', rules.length) ? MirrorSerializer._rulesText(rules) : null;
  }

  adoptedChange(root) {
    const sheets = MirrorSerializer._adoptedSheets(root);
    return this._sent.differs(root, 'adopted', MirrorSerializer._shapeOf(sheets)) ? MirrorSerializer._textOf(sheets) : null;
  }


  _tree(root) {
    const out = { i: this._ids.assign(root), c: this._children(root) };
    const sheets = MirrorSerializer._adoptedSheets(root);
    this._sent.differs(root, 'adopted', MirrorSerializer._shapeOf(sheets));
    if (sheets.length) out.ad = MirrorSerializer._textOf(sheets);
    return out;
  }

  _children(node) {
    const out = [];
    for (const child of node.childNodes) {
      const data = this.serialize(child);
      if (data) out.push(data);
    }
    return out;
  }

  _element(element) {
    const tag = element.localName;
    const attributeOf = (name) => element.getAttribute(name);
    if (!this._policy.keepsElement(tag, attributeOf)) return null;
    const out = { i: this._ids.assign(element), n: tag };
    const namespace = MirrorSerializer.NAMESPACES[element.namespaceURI];
    if (namespace) out.ns = namespace;
    this._addAttributes(out, element, attributeOf);
    const children = this._children(element);
    if (children.length) out.c = children;
    this._addShadow(out, element);
    this._addState(out, element);
    return out;
  }

  _addAttributes(out, element, attributeOf) {
    for (const attribute of element.attributes) {
      const value = this._policy.attributeValue(out.n, attribute.name, attribute.value, attributeOf);
      if (value == null) continue;
      if (!out.a) out.a = {};
      out.a[attribute.name] = value;
    }
  }

  _addShadow(out, element) {
    if (element.shadowRoot) out.sh = this.shadow(element);
    else if (out.n.includes('-')) this._onShadowless(element);
  }

  _addState(out, element) {
    if (MirrorSerializer.FIELD_TAGS.has(out.n)) this._addField(out, element);
    if (out.n === 'style') this._addScriptedCss(out, element);
    if (out.n === 'canvas') this._addBitmap(out, element);
    if (element.scrollTop || element.scrollLeft) out.sc = this._position.scrollSpotOf(element);
  }

  _addField(out, element) {
    this.fieldChange(element);
    Object.assign(out, this._fieldState(element));
  }

  _fieldState(element) {
    const type = String(element.type || '').toLowerCase();
    const state = { v: this._policy.fieldValue(element.localName, type, String(element.value == null ? '' : element.value)) };
    if (MirrorSerializer.CHECKABLE.has(type)) state.ck = !!element.checked;
    return state;
  }

  _addScriptedCss(out, style) {
    const rules = MirrorSerializer._scriptedRules(style);
    this._sent.differs(style, 'rules', rules.length);
    if (rules.length) out.css = MirrorSerializer._rulesText(rules);
  }

  _addBitmap(out, canvas) {
    const pixels = canvas.width * canvas.height;
    if (!pixels || pixels > MirrorSerializer.MAX_CANVAS_PIXELS) return;
    try { out.bmp = canvas.toDataURL(MirrorSerializer.CANVAS_FORMAT, MirrorSerializer.CANVAS_QUALITY); } catch (_) {}
  }


  static _scriptedRules(style) {
    return !MirrorSerializer._hasText(style) && style.sheet ? MirrorSerializer._rulesOf(style.sheet) : [];
  }

  static _hasText(style) {
    for (const child of style.childNodes) {
      if (child.nodeType === 3 && /\S/.test(child.data)) return true;
    }
    return false;
  }

  static _rulesOf(sheet) {
    try { return sheet.cssRules || []; } catch (_) { return []; }
  }

  static _rulesText(rules) {
    return Array.from(rules, (rule) => rule.cssText).join('\n');
  }

  static _shapeOf(sheets) {
    return sheets.map((sheet) => MirrorSerializer._rulesOf(sheet).length).join(',');
  }

  static _textOf(sheets) {
    return sheets.map((sheet) => MirrorSerializer._rulesText(MirrorSerializer._rulesOf(sheet)));
  }

  static _adoptedSheets(root) {
    try { return Array.from(root.adoptedStyleSheets || []); } catch (_) { return []; }
  }
}

if (typeof module !== 'undefined') module.exports = MirrorSerializer;
