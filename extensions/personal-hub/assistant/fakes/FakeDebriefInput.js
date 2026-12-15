const ScriptedFake = require('./ScriptedFake');

class FakeDebriefInput extends ScriptedFake {
  static INPUT_ANSWER = 'input';

  constructor(options = {}) {
    super(options);
    this._pending = null;
  }

  async listen(card) {
    if (this._answers.has('listen')) return this._call('listen', [card], () => null);
    this.calls.push({ method: 'listen', args: [card] });
    return new Promise((resolve) => { this._pending = { card, resolve }; });
  }

  choose(actionId, input = null) {
    if (!this._pending) throw new Error('Nothing is listening');
    const offered = this._pending.card.actions.some((action) => action.id === actionId)
      || (this._pending.card.input && actionId === FakeDebriefInput.INPUT_ANSWER);
    if (!offered) throw new Error(`${actionId} is not offered by the card`);
    this._settle({ actionId, input });
  }

  stop() {
    this._call('stop', [], () => undefined);
    if (this._pending) this._settle(null);
  }

  _settle(answer) {
    const { resolve } = this._pending;
    this._pending = null;
    resolve(answer);
  }
}

module.exports = FakeDebriefInput;
