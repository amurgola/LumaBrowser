class Judgement {
  get kind() {
    throw new Error(`${this.constructor.name} must define kind`);
  }

  messages(_input) {
    throw new Error(`${this.constructor.name} must implement messages(input)`);
  }

  parse(_text, _input) {
    throw new Error(`${this.constructor.name} must implement parse(text, input)`);
  }

  fallback(_input) {
    throw new Error(`${this.constructor.name} must implement fallback(input)`);
  }

  label(_input) {
    return `Hub assistant: ${this.kind}`;
  }
}

module.exports = Judgement;
