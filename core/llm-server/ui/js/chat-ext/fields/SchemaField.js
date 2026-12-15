export default class SchemaField {
  static get types() {
    throw new Error(`${this.name}.types is not implemented`);
  }

  field(_spec) {
    return {};
  }
}
