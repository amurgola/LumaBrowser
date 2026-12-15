const DebriefInput = require('./DebriefInput');

class TapDebriefInput extends DebriefInput {
  static INPUT_ANSWER = 'input';

  constructor() {
    super();
    this._pending = null;
  }

  async listen(card) {
    if (this._pending) this._settle(null);
    return new Promise((resolve) => { this._pending = { card, resolve }; });
  }

  choose(actionId, input = null) {
    if (!this._pending) throw new Error('No card is waiting for an answer');
    if (!this._offers(this._pending.card, actionId)) throw new Error(`${actionId} is not offered by the card`);
    this._settle({ actionId, input });
  }

  stop() {
    if (this._pending) this._settle(null);
  }

  _offers(card, actionId) {
    if (actionId === TapDebriefInput.INPUT_ANSWER) return !!card.input;
    return (card.actions || []).some((action) => action.id === actionId);
  }

  _settle(answer) {
    const { resolve } = this._pending;
    this._pending = null;
    resolve(answer);
  }
}

module.exports = TapDebriefInput;
