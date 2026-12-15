class FlowSteps {
  constructor({ log }) {
    this._log = log;
    this._pending = new Set();
    this._queues = new Map();
    this._waiters = new Set();
  }

  run(name, work) {
    let outcome;
    try {
      outcome = work();
    } catch (error) {
      this._fail(name, error);
      return null;
    }
    if (!outcome || typeof outcome.then !== 'function') return outcome;
    return this._track(Promise.resolve(outcome).then(null, (error) => { this._fail(name, error); return null; }));
  }

  queue(key, name, work) {
    const previous = this._queues.get(key) || Promise.resolve();
    const turn = previous.then(() => this.run(name, work));
    const tail = turn.then(() => undefined);
    this._queues.set(key, tail);
    tail.then(() => { if (this._queues.get(key) === tail) this._queues.delete(key); });
    return this._track(turn);
  }

  whenSettled(name, work) {
    const turn = this._othersSettled().then(() => this.run(name, work));
    this._waiters.add(turn);
    turn.then(() => this._waiters.delete(turn));
    return this._track(turn);
  }

  async attempt(name, work) {
    try {
      return await work();
    } catch (error) {
      this._fail(name, error);
      return null;
    }
  }

  async idle() {
    while (this._pending.size) await Promise.all([...this._pending]);
  }

  async _othersSettled() {
    let others = this._others();
    while (others.length) {
      await Promise.all(others);
      others = this._others();
    }
  }

  _others() {
    return [...this._pending].filter((step) => !this._waiters.has(step));
  }

  _track(promise) {
    this._pending.add(promise);
    promise.then(() => this._pending.delete(promise));
    return promise;
  }

  _fail(name, error) {
    try { this._log(`could not ${name}: ${(error && error.message) || String(error)}`); } catch (_) {}
  }
}

module.exports = FlowSteps;
