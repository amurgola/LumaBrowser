import ResonantView from '../../resonant/ResonantView.js';

export default class TurnView {
  static _byElement = new WeakMap();

  static of(element) {
    return (element && TurnView._byElement.get(element)) || null;
  }

  static element(markup) {
    const holder = document.createElement('template');
    holder.innerHTML = markup;
    return holder.content.firstElementChild;
  }

  constructor({ message, host, markup, templates, handlers, model, resting, afterDraw }) {
    this.message = message;
    this._model = model;
    this._afterDraw = afterDraw || (() => {});
    this.element = TurnView.element(host);
    this.view = new ResonantView({ markup, templates, state: { ...(resting || {}), ...model(message, this) }, handlers: handlers(this) });
    this.view.mount(this.element);
    TurnView._byElement.set(this.element, this);
  }

  draw() {
    this.view.flush();
    this._afterDraw(this);
    return this;
  }

  refresh() {
    return this.set(this._model(this.message, this));
  }

  set(values) {
    this.view.set(values);
    return this.draw();
  }

  get state() {
    return this.view.state;
  }

  find(selector) {
    return this.element.querySelector(selector);
  }
}
