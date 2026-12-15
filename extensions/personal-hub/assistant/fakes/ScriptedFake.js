class ScriptedFake {
  constructor({ bus = null, now = () => new Date() } = {}) {
    this.calls = [];
    this._answers = new Map();
    this._bus = bus;
    this._now = now;
    this._sequence = 0;
  }

  script(method, answer) {
    this._answers.set(method, answer);
    return this;
  }

  callsOf(method) {
    return this.calls.filter((call) => call.method === method).map((call) => call.args);
  }

  _call(method, args, byDefault) {
    this.calls.push({ method, args });
    if (!this._answers.has(method)) return byDefault();
    const answer = this._answers.get(method);
    return typeof answer === 'function' ? answer(...args) : answer;
  }

  _emit(name, payload) {
    if (this._bus) this._bus.emit(name, payload);
  }

  _id(prefix) {
    this._sequence += 1;
    return `${prefix}_fake_${this._sequence}`;
  }

  _nowIso() {
    return this._now().toISOString();
  }
}

module.exports = ScriptedFake;
