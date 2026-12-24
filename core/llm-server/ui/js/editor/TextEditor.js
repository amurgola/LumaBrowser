import FieldSurface from './surface/FieldSurface.js';
import EditorFeatures from './EditorFeatures.js';
import EditorStatus from './EditorStatus.js';

const DEFAULT_TOOLS = ['suggestion', 'rewrite', 'assist', 'compose'];
const NO_AI = { ai: false, tools: [], mentions: false };

export default class TextEditor {
  static STATUS = EditorStatus;
  static DEFAULT_TOOLS = DEFAULT_TOOLS;

  constructor(host, options = {}) {
    this.host = host;
    this.options = TextEditor._withClient(options, this);
    this.surface = null;
    this.resonant = null;
    this._context = TextEditor._contextOf(options.context);
    this._capabilities = options.client ? NO_AI : null;
    this._features = [];
    this._marks = new Map();
    this._listeners = [];
    this._nextChange = null;
    this._lastText = '';
    this._hostAdded = false;
  }

  static enhance(field, options = {}) {
    return TextEditor._mountAfter(field, { ...options, field });
  }

  static overlay(element, options = {}) {
    if (typeof options.surface !== 'function') throw new Error('TextEditor.overlay needs a surface(editor) option');
    return TextEditor._mountAfter(element, options);
  }

  mount() {
    this._buildSurface();
    this._attachFeatures();
    this._watchOutsidePresses();
    this._askCapabilities();
    return this;
  }

  destroy() {
    for (const feature of [...this._features].reverse()) { feature.dismiss(); feature.stop(); feature.detach(); }
    this._features = [];
    for (const [target, type, listener] of this._listeners) target.removeEventListener(type, listener);
    this._listeners = [];
    if (this._unwatchClient) this._unwatchClient();
    this.surface.destroy();
    if (this._hostAdded) this.host.remove(); else this.host.innerHTML = '';
  }

  get text() {
    return this.surface.text;
  }

  set text(value) {
    this._dismissAll();
    this.surface.setText(String(value == null ? '' : value));
    this._textChanged({ source: 'replace' }, false);
  }

  updateContext(changes) {
    this._context = TextEditor._contextOf({ ...this._context, ...changes });
    for (const feature of this._features) feature.onContext();
  }

  setCapabilities(capabilities) {
    this._capabilities = capabilities || NO_AI;
    for (const feature of this._features) feature.onContext();
  }

  capabilities() {
    return this._capabilities;
  }

  async refreshCapabilities() {
    const client = this.options.client;
    if (!client) return;
    let fresh = null;
    try { fresh = await client.capabilities(); } catch (_) { return; }
    if (JSON.stringify(fresh) !== JSON.stringify(this._capabilities)) this.setCapabilities(fresh);
  }

  focus() {
    this.surface.focus();
  }

  context() {
    const added = this._features.flatMap((feature) => feature.contexts());
    if (!added.length) return this._context;
    return { ...this._context, additionalContexts: [...(this._context.additionalContexts || []), ...added] };
  }

  offers(tool) {
    if (!this.options.runTool || !this._context.tools.includes(tool)) return false;
    return !this._capabilities || (this._capabilities.ai && this._capabilities.tools.includes(tool));
  }

  runTool(name, args, signal) {
    return this.options.runTool(name, this.context(), args, signal);
  }

  replace(start, end, text, change) {
    this._nextChange = change || null;
    this.surface.replace(start, end, text);
    this._nextChange = null;
  }

  liesOver() {
    return this._hostAdded;
  }

  feature(id) {
    return this._features.find((feature) => feature.constructor.ID === id) || null;
  }

  isBusy() {
    return this._features.some((feature) => feature.isBusy());
  }

  isCursorHeld() {
    return this._features.some((feature) => feature.holdsCursor());
  }

  lock(status) {
    this._dismissAll();
    this.status(status);
  }

  status(status, detail) {
    if (this.options.onStatus) this.options.onStatus(status, detail || '');
  }

  notify(name, payload) {
    const listener = this.options[`on${name[0].toUpperCase()}${name.slice(1)}`];
    if (listener) listener(payload);
  }

  now() {
    return this.options.now ? this.options.now() : Date.now();
  }

  addRailButton(markup) {
    this._rail.insertAdjacentHTML('beforeend', markup);
    return this._rail.lastElementChild;
  }

  addPanel(markup) {
    this.host.insertAdjacentHTML('beforeend', markup);
    return this.host.lastElementChild;
  }

  mark(owner, marks) {
    this._marks.set(owner, marks || []);
    this.surface.setMarks([...this._marks.values()].flat());
  }

  static _withClient(options, editor) {
    const client = options.client;
    if (!client) return options;
    return {
      runTool: (name, context, args, signal) => client.runTool(name, context, args, signal),
      searchMentions: (query) => (editor._capabilities.mentions ? client.searchMentions(query, editor._context) : { items: [] }),
      mentionContext: (item) => client.mentionContext(item, editor._context),
      selectionActions: () => client.selectionActions(editor._context),
      ...options,
    };
  }

  static _mountAfter(element, options) {
    const host = element.ownerDocument.createElement('div');
    element.insertAdjacentElement('afterend', host);
    const editor = new TextEditor(host, options);
    editor._hostAdded = true;
    return editor.mount();
  }

  static _contextOf(context) {
    const given = context || {};
    return { ...given, tools: Array.isArray(given.tools) ? given.tools : [...DEFAULT_TOOLS] };
  }

  _buildSurface() {
    const Resonant = this.options.Resonant || window.Resonant;
    this.host.classList.add('pe-editor', 'luma-rim');
    this.host.innerHTML = '';
    this.resonant = new Resonant({ rootElement: this.host, bindToWindow: false });
    this.surface = this.options.surface ? this.options.surface(this) : new FieldSurface(this.host, this.resonant, this.options);
    this.surface.mount(this._surfaceHandlers());
    this._lastText = this.surface.text;
    this.resonant.add('draft', this._lastText);
    if (this.options.onChange) this.resonant.addCallback('draft', (text) => this.options.onChange(text));
    this.host.insertAdjacentHTML('beforeend', '<div class="pe-rail"></div>');
    this._rail = this.host.lastElementChild;
  }

  _attachFeatures() {
    for (const feature of EditorFeatures.build(this.options.features)) {
      feature.attach(this);
      this._features.push(feature);
    }
  }

  _surfaceHandlers() {
    const each = (call) => { for (const feature of this._features) call(feature); };
    return {
      change: (detail) => this._edited(detail),
      key: (event) => this._onKey(event),
      selection: (how) => each((feature) => feature.onSelection(how)),
      scroll: () => each((feature) => feature.onScroll()),
      blur: () => each((feature) => feature.onBlur()),
      press: () => each((feature) => feature.onPress()),
      clipboard: (event, cut) => this._features.some((feature) => feature.onClipboard(event, cut)),
      reset: () => this._replacedOutside(),
    };
  }

  _replacedOutside() {
    this._dismissAll();
    this._textChanged({ source: 'replace' }, false);
  }

  _dismissAll() {
    for (const feature of this._features) feature.dismiss();
  }

  _edited(detail) {
    const change = this._nextChange || detail;
    this._nextChange = null;
    this._textChanged(change, true);
  }

  _textChanged(change, typed) {
    const text = this.surface.text;
    const before = this._lastText;
    this._lastText = text;
    if (text !== before) for (const feature of this._features) feature.onChange(text, change, before);
    if (typed) for (const feature of this._features) feature.onInput();
    this.resonant.draft = text;
  }

  _onKey(event) {
    if (event.key === 'Escape' && this.isBusy()) {
      event.preventDefault();
      for (const feature of this._features) feature.stop();
      this.status(EditorStatus.IDLE);
      return;
    }
    for (const feature of this._features) {
      if (feature.onKey(event)) return;
    }
  }

  _watchOutsidePresses() {
    const doc = this.host.ownerDocument;
    const listener = (event) => {
      if (this.host.contains(event.target)) return;
      for (const feature of this._features) feature.onOutsidePress();
    };
    doc.addEventListener('mousedown', listener);
    this._listeners.push([doc, 'mousedown', listener]);
  }

  async _askCapabilities() {
    const client = this.options.client;
    if (!client) return;
    if (typeof client.watch === 'function') this._unwatchClient = client.watch((capabilities) => this.setCapabilities(capabilities));
    try { this.setCapabilities(await client.capabilities()); } catch (_) { this.setCapabilities(NO_AI); }
  }
}
