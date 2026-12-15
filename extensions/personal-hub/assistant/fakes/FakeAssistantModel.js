const AssistantModel = require('../judgement/AssistantModel');
const JudgementKind = require('../judgement/JudgementKind');

class FakeAssistantModel {
  constructor() {
    this.calls = [];
    this._byKind = new Map();
  }

  scriptKind(kind, answer) {
    JudgementKind.require(kind, 'JudgementKind');
    this._byKind.set(kind, answer);
    return this;
  }

  async judge(judgement, input) {
    this.calls.push({ kind: judgement.kind, input });
    if (!this._byKind.has(judgement.kind)) return { result: judgement.fallback(input), method: AssistantModel.RULES, error: null };
    const answer = this._byKind.get(judgement.kind);
    return { result: typeof answer === 'function' ? answer(input) : answer, method: AssistantModel.MODEL, error: null };
  }
}

module.exports = FakeAssistantModel;
