class AssistantRecord {
  static FIELDS = {};

  constructor(values = {}) {
    const source = values || {};
    for (const [name, field] of Object.entries(this.constructor.FIELDS)) {
      this[name] = field.normalize(source[name], `${this.constructor.name}.${name}`);
    }
    Object.freeze(this);
  }

  static from(source) {
    if (source instanceof this) return source;
    return new this(source || {});
  }

  static fromList(list) {
    return (Array.isArray(list) ? list : []).map((entry) => this.from(entry));
  }

  toJSON() {
    const plain = {};
    for (const name of Object.keys(this.constructor.FIELDS)) plain[name] = AssistantRecord._plain(this[name]);
    return plain;
  }

  with(changes) {
    return this.constructor.from({ ...this.toJSON(), ...changes });
  }


  static requiredText() {
    return { normalize: (value, label) => {
      if (value === undefined || value === null || String(value) === '') throw new Error(`${label} is required`);
      return String(value);
    } };
  }

  static text(fallback = '') {
    return { normalize: (value) => (value === undefined || value === null ? fallback : String(value)) };
  }

  static optionalText() {
    return { normalize: (value) => (value === undefined || value === null || value === '' ? null : String(value)) };
  }

  static time({ required = false } = {}) {
    return { normalize: (value, label) => {
      if (value === undefined || value === null || value === '') {
        if (required) throw new Error(`${label} is required`);
        return null;
      }
      if (value instanceof Date) return value.toISOString();
      if (!Number.isFinite(Date.parse(String(value)))) throw new Error(`${label}: "${value}" is not a time`);
      return String(value);
    } };
  }

  static number(fallback = 0) {
    return { normalize: (value, label) => AssistantRecord._number(value, label, fallback) };
  }

  static optionalNumber() {
    return { normalize: (value, label) => AssistantRecord._number(value, label, null) };
  }

  static flag(fallback = false) {
    return { normalize: (value) => (value === undefined || value === null ? fallback : value === true || value === 1 || value === '1' || value === 'true') };
  }

  static optionalFlag() {
    return { normalize: (value) => (value === undefined || value === null || value === '' ? null : value === true || value === 1 || value === '1' || value === 'true') };
  }

  static oneOf(EnumClass, fallback = undefined) {
    return { normalize: (value, label) => {
      if ((value === undefined || value === null || value === '') && fallback !== undefined) return fallback;
      return EnumClass.require(value, label);
    } };
  }

  static optionalOneOf(EnumClass) {
    return { normalize: (value, label) => (value === undefined || value === null || value === '' ? null : EnumClass.require(value, label)) };
  }

  static listOf(Kind = null) {
    return { normalize: (value, label) => {
      const list = value === undefined || value === null ? [] : value;
      if (!Array.isArray(list)) throw new Error(`${label}: expected a list`);
      if (!Kind) return Object.freeze(list.map((entry) => AssistantRecord._plain(entry)));
      if (Kind.prototype instanceof AssistantRecord) return Object.freeze(list.map((entry) => Kind.from(entry)));
      return Object.freeze(Kind.requireList(list, label));
    } };
  }

  static object() {
    return { normalize: (value, label) => {
      if (value === undefined || value === null) return Object.freeze({});
      if (typeof value !== 'object' || Array.isArray(value)) throw new Error(`${label}: expected an object`);
      return Object.freeze({ ...value });
    } };
  }

  static record(ModelClass, { required = false } = {}) {
    return { normalize: (value, label) => {
      if (value === undefined || value === null) {
        if (required) throw new Error(`${label} is required`);
        return null;
      }
      return ModelClass.from(value);
    } };
  }

  static _number(value, label, fallback) {
    if (value === undefined || value === null || value === '') return fallback;
    const number = Number(value);
    if (!Number.isFinite(number)) throw new Error(`${label}: "${value}" is not a number`);
    return number;
  }

  static _plain(value) {
    if (value instanceof AssistantRecord) return value.toJSON();
    if (Array.isArray(value)) return value.map((entry) => AssistantRecord._plain(entry));
    if (value && typeof value === 'object') return { ...value };
    return value;
  }
}

module.exports = AssistantRecord;
