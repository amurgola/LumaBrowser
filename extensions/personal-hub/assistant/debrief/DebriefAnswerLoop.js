const CardProducer = require('../models/CardProducer');

class DebriefAnswerLoop {
  constructor({ stage, input }) {
    this._stage = stage;
    this._input = input;
  }

  async run() {
    const answers = [];
    for (let card = this._cardOnScreen(); card; card = this._nextCard(card)) {
      const answer = await this._input.listen(card);
      if (!answer) break;
      this._stage.resolve(card.id, answer);
      answers.push({ cardId: card.id, ...answer });
    }
    return answers;
  }

  stop() {
    this._input.stop();
  }

  _cardOnScreen() {
    const { card } = this._stage.snapshot();
    return card && card.producer === CardProducer.DEBRIEF ? card : null;
  }

  _nextCard(answered) {
    const card = this._cardOnScreen();
    return card && card.id !== answered.id ? card : null;
  }
}

module.exports = DebriefAnswerLoop;
