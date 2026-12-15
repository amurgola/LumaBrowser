class Enumeration {
  static ALL = [];

  static has(value) {
    return this.ALL.includes(value);
  }

  static require(value, label = this.name) {
    if (this.has(value)) return value;
    throw new Error(`${label}: "${value}" is not one of ${this.ALL.join(', ')}`);
  }

  static requireList(values, label = this.name) {
    if (!Array.isArray(values)) throw new Error(`${label}: expected a list of ${this.name} values`);
    return values.map((value) => this.require(value, label));
  }
}

module.exports = Enumeration;
