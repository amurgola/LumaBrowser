export default class FieldValueWatch {
  constructor(field, onSet) {
    this._field = field;
    this._onSet = onSet;
    this._watching = false;
    this._quiet = false;
  }

  start() {
    const inherited = FieldValueWatch._inheritedValue(this._field);
    if (!inherited || Object.prototype.hasOwnProperty.call(this._field, 'value')) return;
    const watch = this;
    Object.defineProperty(this._field, 'value', {
      configurable: true,
      enumerable: inherited.enumerable,
      get() { return inherited.get.call(this); },
      set(next) {
        const before = inherited.get.call(this);
        inherited.set.call(this, next);
        if (!watch._quiet && inherited.get.call(this) !== before) watch._onSet();
      },
    });
    this._watching = true;
  }

  stop() {
    if (this._watching) delete this._field.value;
    this._watching = false;
  }

  quietly(change) {
    this._quiet = true;
    try { change(); } finally { this._quiet = false; }
  }

  static _inheritedValue(field) {
    const descriptor = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(field), 'value');
    return descriptor && descriptor.get && descriptor.set ? descriptor : null;
  }
}
