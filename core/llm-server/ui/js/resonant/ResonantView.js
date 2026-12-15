import ResonantRuntime from './ResonantRuntime.js';
import UiTemplates from '../templates/UiTemplates.js';

export default class ResonantView {
  constructor({ markup, templates, state, handlers, transforms }) {
    this._markup = markup == null ? null : markup;
    this._templates = templates || {};
    this._initialState = state || {};
    this._handlers = handlers || {};
    this._transforms = transforms || {};
    this._host = null;
    this._resonant = null;
  }

  static plain(value) {
    if (Array.isArray(value)) return value.map((entry) => ResonantView.plain(entry));
    if (!ResonantView._isRecord(value)) return value;
    return Object.fromEntries(Object.entries(value).map(([name, entry]) => [name, ResonantView.plain(entry)]));
  }

  static _isRecord(value) {
    if (value === null || typeof value !== 'object') return false;
    const prototype = Object.getPrototypeOf(value);
    return prototype === null || Object.getPrototypeOf(prototype) === null;
  }

  mount(host) {
    this._host = host;
    if (this._markup !== null) host.innerHTML = this._markup;
    this._resonant = ResonantRuntime.scoped(host);
    this._register();
    this._resonant.addAll(this._initialState);
    this._resonant.bindEvents(host);
    return this;
  }

  get isMounted() {
    return this._resonant !== null;
  }

  get state() {
    return this._resonant;
  }

  set(values) {
    for (const [name, value] of Object.entries(values)) {
      if (name in this._resonant.data) this._resonant[name] = value;
      else this._resonant.add(name, value);
    }
    return this;
  }

  onChange(name, listener, options) {
    return this._resonant.addCallback(name, listener, options);
  }

  settled() {
    return this._resonant.settled();
  }

  flush() {
    this._resonant.flush();
    return this;
  }

  unmount() {
    if (this._host && this._markup !== null) this._host.innerHTML = '';
    this._host = null;
    this._resonant = null;
  }

  _register() {
    UiTemplates.registerAll(this._resonant);
    for (const [name, html] of Object.entries(this._templates)) this._resonant.registerTemplate(name, html);
    for (const [name, handler] of Object.entries(this._handlers)) this._resonant.handler(name, handler);
    for (const [name, transform] of Object.entries(this._transforms)) this._resonant.transform(name, transform);
  }
}
