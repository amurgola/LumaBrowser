class DebriefInput {
  async listen(_card) {
    throw new Error(`${this.constructor.name} must implement listen(card)`);
  }

  stop() {
    throw new Error(`${this.constructor.name} must implement stop()`);
  }
}

module.exports = DebriefInput;
