class Investigator {
  get id() {
    throw new Error(`${this.constructor.name} must define id`);
  }

  appliesTo(_item) {
    throw new Error(`${this.constructor.name} must implement appliesTo(item)`);
  }

  async investigate(_item) {
    throw new Error(`${this.constructor.name} must implement investigate(item)`);
  }
}

module.exports = Investigator;
